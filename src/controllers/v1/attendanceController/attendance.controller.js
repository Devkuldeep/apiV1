const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { attendanceService } = require('../../../services/index');
const pick = require('../../../utils/pick');

const createAttendance = catchAsync(async (req, res) => {
  const attendance = await attendanceService.createAttendance({
    ...req.body,
    userId: req.body.userId || req.user.id,
  });

  res.status(httpStatus.CREATED).send(attendance);
});

const getAttendances = catchAsync(async (req, res) => {
  // Extract basic filter parameters
  const baseFilter = pick(req.query, ['userId', 'status']);
  const filter = { ...baseFilter };

  // Handle date parameter (exact date)
  if (req.query.date) {
    try {
      const date = new Date(req.query.date);
      if (!isNaN(date.getTime())) {
        // Find attendance records for this specific date
        filter.date = {
          $gte: new Date(date.setHours(0, 0, 0, 0)),
          $lte: new Date(date.setHours(23, 59, 59, 999)),
        };
      }
    } catch (error) {
      console.error('Error parsing date parameter:', error);
    }
  }

  // Handle date range parameters
  if (!req.query.date && (req.query.startDate || req.query.endDate)) {
    filter.date = {};

    if (req.query.startDate) {
      try {
        const startDate = new Date(req.query.startDate);
        if (!isNaN(startDate.getTime())) {
          filter.date.$gte = new Date(startDate.setHours(0, 0, 0, 0));
        }
      } catch (error) {
        console.error('Error parsing startDate parameter:', error);
      }
    }

    if (req.query.endDate) {
      try {
        const endDate = new Date(req.query.endDate);
        if (!isNaN(endDate.getTime())) {
          filter.date.$lte = new Date(endDate.setHours(23, 59, 59, 999));
        }
      } catch (error) {
        console.error('Error parsing endDate parameter:', error);
      }
    }
  }

  // Extract pagination and sorting options
  const options = pick(req.query, ['sortBy', 'limit', 'page']);

  console.log('Attendance filter:', filter);
  console.log('Attendance options:', options);

  const result = await attendanceService.queryAttendances(filter, options);
  res.send(result);
});

const getAttendance = catchAsync(async (req, res) => {
  const attendance = await attendanceService.getAttendanceById(req.params.attendanceId);
  res.send(attendance);
});

const updateAttendance = catchAsync(async (req, res) => {
  const attendance = await attendanceService.updateAttendanceById(req.params.attendanceId, req.body);
  res.send(attendance);
});

const deleteAttendance = catchAsync(async (req, res) => {
  await attendanceService.deleteAttendanceById(req.params.attendanceId);
  res.status(httpStatus.NO_CONTENT).send();
});

const getUserAttendanceReport = catchAsync(async (req, res) => {
  const { userId, startDate, endDate } = req.query;

  try {
    // Validate and parse dates
    const parsedStartDate = new Date(startDate);
    const parsedEndDate = new Date(endDate);

    // Check if dates are valid
    if (isNaN(parsedStartDate.getTime()) || isNaN(parsedEndDate.getTime())) {
      return res.status(httpStatus.BAD_REQUEST).send({
        code: httpStatus.BAD_REQUEST,
        message: 'Invalid date format. Please use ISO format (YYYY-MM-DD).',
      });
    }

    const report = await attendanceService.getUserAttendanceReport(userId || req.user.id, parsedStartDate, parsedEndDate);

    res.send(report);
  } catch (error) {
    console.error('Error in getUserAttendanceReport:', error);
    res.status(httpStatus.BAD_REQUEST).send({
      code: httpStatus.BAD_REQUEST,
      message: 'Error processing attendance report. Please check your input.',
    });
  }
});

const getMyTodayAttendance = catchAsync(async (req, res) => {
  const attendance = await attendanceService.getTodayAttendanceByUserId(req.user.id);
  res.send(attendance);
});

const getAttendanceStats = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['userId', 'startDate', 'endDate', 'period', 'department']);
  
  try {
    const stats = await attendanceService.getAttendanceStats(filter);
    res.send({
      success: true,
      message: 'Attendance statistics retrieved successfully',
      data: stats,
    });
  } catch (error) {
    console.error('Error in getAttendanceStats:', error);
    res.status(httpStatus.BAD_REQUEST).send({
      success: false,
      message: 'Error retrieving attendance statistics. Please check your input.',
      error: error.message,
    });
  }
});

const getCurrentMonthStats = catchAsync(async (req, res) => {
  try {
    const userId = req.query.userId || req.user.id;
    const stats = await attendanceService.getCurrentMonthStats(userId);
    
    res.send({
      success: true,
      message: 'Current month attendance statistics retrieved successfully',
      data: stats,
    });
  } catch (error) {
    console.error('Error in getCurrentMonthStats:', error);
    res.status(httpStatus.BAD_REQUEST).send({
      success: false,
      message: 'Error retrieving current month attendance statistics.',
      error: error.message,
    });
  }
});

module.exports = {
  createAttendance,
  getAttendances,
  getAttendance,
  updateAttendance,
  deleteAttendance,
  getUserAttendanceReport,
  getMyTodayAttendance,
  getAttendanceStats,
  getCurrentMonthStats,
};
