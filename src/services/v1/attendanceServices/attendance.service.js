const httpStatus = require('http-status');
const { Attendance, Holiday, Event, Notification, User } = require('../../../models');
const ApiError = require('../../../utils/ApiError');
const holidayService = require('../../../services/v1/attendanceServices/holiday.service');

/**
 * Create an attendance record
 * @param {Object} attendanceBody
 * @returns {Promise<Attendance>}
 */
const createAttendance = async (attendanceBody) => {
  // Check if it's a holiday
  const isholiday = await holidayService.isHoliday(attendanceBody.date);
  if (isholiday) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Cannot mark attendance on a holiday');
  }

  // Check if user already has an attendance record for this date
  const existingAttendance = await Attendance.findOne({
    userId: attendanceBody.userId,
    date: {
      $gte: new Date(attendanceBody.date).setHours(0, 0, 0, 0),
      $lte: new Date(attendanceBody.date).setHours(23, 59, 59, 999),
    },
  });

  if (existingAttendance) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Attendance already marked for this date');
  }

  const attendance = await Attendance.create(attendanceBody);

  // Create notification for the user and managers if status is not 'Present'
  try {
    if (attendance.status !== 'Present') {
      // Get user details for the notification
      // const user = await User.findById(attendance.userId, 'fullName');

      // Create notification for the user
      const userNotification = {
        title: `Attendance Marked: ${attendance.status}`,
        message: `Your attendance for ${new Date(attendance.date).toLocaleDateString()} has been marked as ${attendance.status}.`,
        type: attendance.status === 'Absent' ? 'error' : 'warning',
        category: 'attendance',
        recipients: [attendance.userId],
        relatedTo: {
          model: 'Attendance',
          id: attendance._id,
        },
      };

      await Notification.create(userNotification);

      // // Create notification for managers/admins if status is 'Absent'
      // if (attendance.status === 'Absent' || attendance.status === 'Late') {
      //   const managerNotification = {
      //     title: `Attendance Alert: ${user ? user.fullName : 'Employee'}`,
      //     message: `${user ? user.fullName : 'An employee'} is marked as ${attendance.status} for ${new Date(attendance.date).toLocaleDateString()}.`,
      //     type: 'warning',
      //     category: 'attendance',
      //     relatedTo: {
      //       model: 'Attendance',
      //       id: attendance._id,
      //     },
      //   };
      //
      //   await notificationService.createNotificationsForRoles(['admin', 'manager'], managerNotification);
      // }
    }
  } catch (error) {
    console.error('Error creating attendance notification:', error);
    // Don't fail attendance creation if notification creation fails
  }

  return attendance;
};

const getAttendanceByUserIdAndDate = async (userId, date) => {
  return Attendance.findOne({
    userId: userId,
    date: {
      $gte: new Date(date).setHours(0, 0, 0, 0),
      $lte: new Date(date).setHours(23, 59, 59, 999),
    },
  });
};

/**
 * Query for attendance records
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<void>}
 */
const queryAttendances = async (filter, options) => {
  // Process the filter
  const processedFilter = { ...filter };

  // Add populate options to the options object
  options.populateOptions = [
    {
      path: 'userId',
      select: 'fullName email phoneNumber username role isActivated profilePicture department',
    },
  ];

  // Add sorting by date if not specified
  if (!options.sortBy) {
    options.sortBy = 'date:desc';
  }

  return Attendance.paginate(processedFilter, options);
};

/**
 * Get attendance by id
 * @param {ObjectId} id
 * @returns {Promise<Attendance>}
 */
const getAttendanceById = async (id) => {
  const attendance = await Attendance.findById(id);
  if (!attendance) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Attendance record not found');
  }
  return attendance;
};

/**
 * Update attendance by id
 * @param {ObjectId} attendanceId
 * @param {Object} updateBody
 * @returns {Promise<Attendance>}
 */
const updateAttendanceById = async (attendanceId, updateBody) => {
  const attendance = await getAttendanceById(attendanceId);
  Object.assign(attendance, updateBody);
  await attendance.save();
  return attendance;
};

/**
 * Delete attendance by id
 * @param {ObjectId} attendanceId
 * @returns {Promise<Attendance>}
 */
const deleteAttendanceById = async (attendanceId) => {
  const attendance = await Attendance.findByIdAndDelete(attendanceId);
  if (!attendance) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Attendance record not found');
  }
  return attendance;
};

/**
 * Get user attendance for a date range
 * @param {ObjectId} userId
 * @param {Date} startDate
 * @param {Date} endDate
 * @returns {Promise<Object>}
 */
const getUserAttendanceReport = async (userId, startDate, endDate) => {
  // Ensure dates are properly set to start and end of day
  const startOfDay = new Date(startDate);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(endDate);
  endOfDay.setHours(23, 59, 59, 999);

  console.log(`Generating attendance report for user ${userId} from ${startOfDay.toISOString()} to ${endOfDay.toISOString()}`);

  // Get attendance records
  const attendanceRecords = await Attendance.find({
    userId,
    date: {
      $gte: startOfDay,
      $lte: endOfDay,
    },
  })
    .sort({ date: 1 })
    .populate('userId');

  // Get holidays in the range
  const holidays = await Holiday.find({
    date: {
      $gte: startOfDay,
      $lte: endOfDay,
    },
    affectsAttendance: true,
  })
    .sort({ date: 1 })
    .populate('createdBy');

  // Get events that affect attendance
  const events = await Event.find({
    attendees: userId,
    affectsAttendance: true,
    $or: [
      {
        startDate: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      },
      {
        endDate: {
          $gte: startOfDay,
          $lte: endOfDay,
        },
      },
    ],
  })
    .sort({ startDate: 1 })
    .populate('organizer');

  // Calculate working days (excluding weekends and holidays)
  const workingDays = [];
  const holidayDates = holidays.map((h) => h.date.toISOString().split('T')[0]);

  for (let d = new Date(startOfDay); d <= endOfDay; d.setDate(d.getDate() + 1)) {
    const dayOfWeek = d.getDay();
    const dateStr = d.toISOString().split('T')[0];

    // Skip weekends (0 = Sunday, 6 = Saturday)
    if (dayOfWeek !== 0 && dayOfWeek !== 6 && !holidayDates.includes(dateStr)) {
      workingDays.push(new Date(d));
    }
  }

  // Calculate statistics
  const present = attendanceRecords.filter((a) => a.status === 'Present').length;
  const absent = attendanceRecords.filter((a) => a.status === 'Absent').length;
  const halfDay = attendanceRecords.filter((a) => a.status === 'Half Day').length;
  const late = attendanceRecords.filter((a) => a.status === 'Late').length;

  return {
    userId,
    startDate,
    endDate,
    workingDays: workingDays.length,
    present,
    absent,
    halfDay,
    late,
    holidays: holidays.length,
    events: events.length,
    attendanceRecords,
  };
};

const getTodayAttendanceByUserId = async (userId) => {
  return Attendance.findOne({
    userId: userId,
    date: {
      $gte: new Date().setHours(0, 0, 0, 0),
      $lte: new Date().setHours(23, 59, 59, 999),
    },
  });
};

/**
 * Get current month detailed attendance statistics for a user
 * @param {ObjectId} userId - User ID (required)
 * @returns {Promise<Object>}
 */
const getCurrentMonthStats = async (userId) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  // Get all attendance records for current month
  const attendanceRecords = await Attendance.find({
    userId,
    date: {
      $gte: startOfMonth,
      $lte: endOfMonth,
    },
  })
    .sort({ date: 1 })
    .populate('userId', 'fullName email department profilePicture');

  // Get holidays in current month
  const holidays = await Holiday.find({
    date: {
      $gte: startOfMonth,
      $lte: endOfMonth,
    },
    affectsAttendance: true,
  }).sort({ date: 1 });

  // Get events affecting attendance in current month
  const events = await Event.find({
    attendees: userId,
    affectsAttendance: true,
    $or: [
      {
        startDate: {
          $gte: startOfMonth,
          $lte: endOfMonth,
        },
      },
      {
        endDate: {
          $gte: startOfMonth,
          $lte: endOfMonth,
        },
      },
    ],
  }).sort({ startDate: 1 });

  // Calculate working days and create calendar
  const calendar = [];
  const holidayDates = holidays.map((h) => h.date.toISOString().split('T')[0]);
  const attendanceMap = {};
  
  // Create attendance map for quick lookup
  attendanceRecords.forEach((record) => {
    const dateKey = record.date.toISOString().split('T')[0];
    attendanceMap[dateKey] = record;
  });

  // Build calendar with all days of current month
  for (let d = new Date(startOfMonth); d <= endOfMonth; d.setDate(d.getDate() + 1)) {
    const dateKey = d.toISOString().split('T')[0];
    const dayOfWeek = d.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isHoliday = holidayDates.includes(dateKey);
    const attendanceRecord = attendanceMap[dateKey];
    
    const dayInfo = {
      date: dateKey,
      dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek],
      isWeekend,
      isHoliday,
      isWorkingDay: !isWeekend && !isHoliday,
      status: null,
      checkIn: null,
      checkOut: null,
      notes: null,
      location: null,
    };

    if (attendanceRecord) {
      dayInfo.status = attendanceRecord.status;
      dayInfo.checkIn = attendanceRecord.checkIn;
      dayInfo.checkOut = attendanceRecord.checkOut;
      dayInfo.notes = attendanceRecord.notes;
      dayInfo.location = attendanceRecord.location;
    } else if (dayInfo.isWorkingDay && d <= now) {
      // If it's a working day and has passed but no attendance record
      dayInfo.status = 'Absent';
    }

    calendar.push(dayInfo);
  }

  // Calculate statistics
  const stats = {
    totalWorkingDays: calendar.filter(day => day.isWorkingDay).length,
    totalDaysInMonth: calendar.length,
    totalWeekends: calendar.filter(day => day.isWeekend).length,
    totalHolidays: calendar.filter(day => day.isHoliday).length,
    present: attendanceRecords.filter(record => record.status === 'Present').length,
    absent: calendar.filter(day => day.status === 'Absent').length,
    halfDay: attendanceRecords.filter(record => record.status === 'Half Day').length,
    late: attendanceRecords.filter(record => record.status === 'Late').length,
  };

  // Calculate percentages
  const workingDaysWithAttendance = calendar.filter(day => day.isWorkingDay && new Date(day.date) <= now).length;
  stats.presentPercentage = workingDaysWithAttendance > 0 ? 
    Math.round((stats.present / workingDaysWithAttendance) * 100 * 100) / 100 : 0;
  stats.absentPercentage = workingDaysWithAttendance > 0 ? 
    Math.round((stats.absent / workingDaysWithAttendance) * 100 * 100) / 100 : 0;

  // Get user info
  const userInfo = attendanceRecords.length > 0 ? attendanceRecords[0].userId : 
    await User.findById(userId, 'fullName email department profilePicture');

  return {
    user: userInfo,
    month: {
      name: now.toLocaleString('default', { month: 'long' }),
      year: now.getFullYear(),
      startDate: startOfMonth,
      endDate: endOfMonth,
    },
    stats,
    calendar,
    holidays: holidays.map(holiday => ({
      date: holiday.date,
      name: holiday.name,
      description: holiday.description,
      type: holiday.type,
    })),
    events: events.map(event => ({
      title: event.title,
      startDate: event.startDate,
      endDate: event.endDate,
      type: event.type,
    })),
    summary: {
      totalAttendanceRecords: attendanceRecords.length,
      workingDaysCompleted: calendar.filter(day => day.isWorkingDay && new Date(day.date) <= now && day.status).length,
      remainingWorkingDays: calendar.filter(day => day.isWorkingDay && new Date(day.date) > now).length,
    },
  };
};

/**
 * Get comprehensive attendance statistics
 * @param {Object} filter - Filter options
 * @param {ObjectId} filter.userId - User ID (optional)
 * @param {Date} filter.startDate - Start date (optional)
 * @param {Date} filter.endDate - End date (optional)
 * @param {String} filter.period - Period type: 'today', 'week', 'month', 'year' (optional)
 * @param {String} filter.department - Department filter (optional)
 * @returns {Promise<Object>}
 */
const getAttendanceStats = async (filter = {}) => {
  const { userId, startDate, endDate, period, department } = filter;

  // Set date range based on period or custom dates
  let dateRange = {};
  const now = new Date();

  if (period) {
    switch (period) {
      case 'today': {
        dateRange = {
          $gte: new Date(now.setHours(0, 0, 0, 0)),
          $lte: new Date(now.setHours(23, 59, 59, 999)),
        };
        break;
      }
      case 'week': {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        dateRange = { $gte: startOfWeek, $lte: endOfWeek };
        break;
      }
      case 'month': {
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        dateRange = { $gte: startOfMonth, $lte: endOfMonth };
        break;
      }
      case 'year': {
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
        dateRange = { $gte: startOfYear, $lte: endOfYear };
        break;
      }
      default: {
        // Last 30 days as default
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(now.getDate() - 30);
        thirtyDaysAgo.setHours(0, 0, 0, 0);
        dateRange = { $gte: thirtyDaysAgo, $lte: now };
      }
    }
  } else if (startDate && endDate) {
    dateRange = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    };
  } else {
    // Default to current month
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    dateRange = { $gte: startOfMonth, $lte: endOfMonth };
  }

  // Build query
  const query = { date: dateRange };
  if (userId) query.userId = userId;

  // Build aggregation pipeline
  const pipeline = [
    { $match: query },
    {
      $lookup: {
        from: 'users',
        localField: 'userId',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
  ];

  // Add department filter if specified
  if (department) {
    pipeline.push({
      $match: { 'user.department': department },
    });
  }

  // Get basic stats
  const statsAggregation = [
    ...pipeline,
    {
      $group: {
        _id: null,
        totalRecords: { $sum: 1 },
        presentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] },
        },
        absentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
        },
        halfDayCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Half Day'] }, 1, 0] },
        },
        lateCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] },
        },
        uniqueUsers: { $addToSet: '$userId' },
      },
    },
    {
      $addFields: {
        uniqueUserCount: { $size: '$uniqueUsers' },
        presentPercentage: {
          $round: [
            {
              $multiply: [
                { $divide: ['$presentCount', '$totalRecords'] },
                100,
              ],
            },
            2,
          ],
        },
        absentPercentage: {
          $round: [
            {
              $multiply: [
                { $divide: ['$absentCount', '$totalRecords'] },
                100,
              ],
            },
            2,
          ],
        },
      },
    },
  ];

  // Get department-wise stats if not filtering by specific department
  const departmentStatsAggregation = [
    ...pipeline,
    {
      $group: {
        _id: '$user.department',
        totalRecords: { $sum: 1 },
        presentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] },
        },
        absentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
        },
        halfDayCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Half Day'] }, 1, 0] },
        },
        lateCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] },
        },
        uniqueUsers: { $addToSet: '$userId' },
      },
    },
    {
      $addFields: {
        department: '$_id',
        uniqueUserCount: { $size: '$uniqueUsers' },
        presentPercentage: {
          $round: [
            {
              $multiply: [
                { $divide: ['$presentCount', '$totalRecords'] },
                100,
              ],
            },
            2,
          ],
        },
      },
    },
    {
      $project: {
        _id: 0,
        department: 1,
        totalRecords: 1,
        presentCount: 1,
        absentCount: 1,
        halfDayCount: 1,
        lateCount: 1,
        uniqueUserCount: 1,
        presentPercentage: 1,
      },
    },
    { $sort: { department: 1 } },
  ];

  // Get daily attendance trend
  const dailyTrendAggregation = [
    ...pipeline,
    {
      $group: {
        _id: {
          $dateToString: { format: '%Y-%m-%d', date: '$date' },
        },
        date: { $first: '$date' },
        totalRecords: { $sum: 1 },
        presentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] },
        },
        absentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
        },
        halfDayCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Half Day'] }, 1, 0] },
        },
        lateCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] },
        },
      },
    },
    {
      $addFields: {
        presentPercentage: {
          $round: [
            {
              $multiply: [
                { $divide: ['$presentCount', '$totalRecords'] },
                100,
              ],
            },
            2,
          ],
        },
      },
    },
    {
      $project: {
        _id: 0,
        date: '$_id',
        totalRecords: 1,
        presentCount: 1,
        absentCount: 1,
        halfDayCount: 1,
        lateCount: 1,
        presentPercentage: 1,
      },
    },
    { $sort: { date: 1 } },
  ];

  // Get top performers (users with highest attendance)
  const topPerformersAggregation = [
    ...pipeline,
    {
      $group: {
        _id: '$userId',
        user: { $first: '$user' },
        totalRecords: { $sum: 1 },
        presentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] },
        },
        absentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
        },
        lateCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] },
        },
      },
    },
    {
      $addFields: {
        attendancePercentage: {
          $round: [
            {
              $multiply: [
                { $divide: ['$presentCount', '$totalRecords'] },
                100,
              ],
            },
            2,
          ],
        },
      },
    },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        userName: '$user.fullName',
        email: '$user.email',
        department: '$user.department',
        totalRecords: 1,
        presentCount: 1,
        absentCount: 1,
        lateCount: 1,
        attendancePercentage: 1,
      },
    },
    { $sort: { attendancePercentage: -1 } },
    { $limit: 10 },
  ];

  // Execute all aggregations
  const [overallStats, departmentStats, dailyTrend, topPerformers] = await Promise.all([
    Attendance.aggregate(statsAggregation),
    !department ? Attendance.aggregate(departmentStatsAggregation) : [],
    Attendance.aggregate(dailyTrendAggregation),
    Attendance.aggregate(topPerformersAggregation),
  ]);

  // Get holidays and events in the date range
  const [holidays, events] = await Promise.all([
    Holiday.find({
      date: dateRange,
      affectsAttendance: true,
    }).countDocuments(),
    Event.find({
      affectsAttendance: true,
      $or: [{ startDate: dateRange }, { endDate: dateRange }],
    }).countDocuments(),
  ]);

  return {
    dateRange: {
      startDate: dateRange.$gte,
      endDate: dateRange.$lte,
    },
    overall: overallStats[0] || {
      totalRecords: 0,
      presentCount: 0,
      absentCount: 0,
      halfDayCount: 0,
      lateCount: 0,
      uniqueUserCount: 0,
      presentPercentage: 0,
      absentPercentage: 0,
    },
    departmentWise: departmentStats,
    dailyTrend,
    topPerformers,
    holidays,
    events,
  };
};

module.exports = {
  createAttendance,
  queryAttendances,
  getAttendanceById,
  updateAttendanceById,
  deleteAttendanceById,
  getUserAttendanceReport,
  getAttendanceByUserIdAndDate,
  getTodayAttendanceByUserId,
  getAttendanceStats,
  getCurrentMonthStats,
};
