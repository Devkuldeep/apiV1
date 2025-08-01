const httpStatus = require('http-status');
const { Holiday } = require('../../../models');
const ApiError = require('../../../utils/ApiError');
// Import notification service directly to avoid circular dependency
const notificationService = require('../notificationServices/notification.service');

/**
 * Create a holiday
 * @param {Object} holidayBody
 * @param {ObjectId} userId
 * @returns {Promise<Holiday>}
 */
const createHoliday = async (holidayBody, userId) => {
  const holiday = await Holiday.create({
    ...holidayBody,
    createdBy: userId,
  });

  // Create notification for all users about the new holiday
  try {
    const holidayDate = new Date(holiday.date).toLocaleDateString();
    const notificationData = {
      title: `New Holiday: ${holiday.name}`,
      message: `A new holiday has been added: ${holiday.name} on ${holidayDate}${holiday.description ? ` - ${holiday.description}` : ''}`,
      type: 'info',
      isGlobal: true,
      sender: userId,
      relatedTo: {
        model: 'Holiday',
        id: holiday._id,
      },
    };
    await notificationService.createGlobalNotification(notificationData);
  } catch (error) {
    console.error('Failed to create holiday notification:', error);
  }

  return holiday;
};

/**
 * Query for holidays
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryHolidays = async (filter, options) => {
  const holidays = await Holiday.paginate(filter, options);
  return holidays;
};

/**
 * Get holiday by id
 * @param {ObjectId} id
 * @returns {Promise<Holiday>}
 */
const getHolidayById = async (id) => {
  const holiday = await Holiday.findById(id);
  if (!holiday) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Holiday not found');
  }
  return holiday;
};

/**
 * Get holidays for a date range
 * @param {Date} startDate
 * @param {Date} endDate
 * @returns {Promise<Holiday[]>}
 */
const getHolidaysInRange = async (startDate, endDate) => {
  return Holiday.find({
    date: {
      $gte: startDate,
      $lte: endDate,
    },
  }).sort({ date: 1 });
};

/**
 * Update holiday by id
 * @param {ObjectId} holidayId
 * @param {Object} updateBody
 * @param {ObjectId} [updatedBy] - ID of user updating the holiday
 * @returns {Promise<Holiday>}
 */
const updateHolidayById = async (holidayId, updateBody, updatedBy) => {
  const holiday = await getHolidayById(holidayId);

  // Check if date is being changed
  const dateChanged = updateBody.date && holiday.date.toISOString() !== new Date(updateBody.date).toISOString();

  // Update the holiday
  Object.assign(holiday, updateBody);
  await holiday.save();

  // Create notification if important details changed
  if (dateChanged || updateBody.name || updateBody.description || updateBody.type) {
    try {
      const holidayDate = new Date(holiday.date).toLocaleDateString();
      const notificationData = {
        title: `Holiday Update: ${holiday.name}`,
        message: `The holiday "${holiday.name}" on ${holidayDate} has been updated${holiday.description ? `: ${holiday.description}` : ''}.`,
        type: 'info',
        isGlobal: true,
        sender: updatedBy || holiday.createdBy,
        relatedTo: {
          model: 'Holiday',
          id: holiday._id,
        },
      };

      await notificationService.createGlobalNotification(notificationData);
    } catch (error) {
      console.error('Error creating holiday update notification:', error);
      // Don't fail holiday update if notification creation fails
    }
  }

  return holiday;
};

/**
 * Delete holiday by id
 * @param {ObjectId} holidayId
 * @returns {Promise<Holiday>}
 */
const deleteHolidayById = async (holidayId) => {
  const holiday = await getHolidayById(holidayId);
  if (!holiday) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Holiday not found');
  }
  await Holiday.deleteOne({ _id: holidayId });
  return holiday;
};

/**
 * Check if a date is a holiday
 * @param {Date} date
 * @returns {Promise<Boolean>}
 */
const isHoliday = async (date) => {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const holiday = await Holiday.findOne({
    date: {
      $gte: startOfDay,
      $lte: endOfDay,
    },
    affectsAttendance: true,
  });

  return !!holiday;
};

module.exports = {
  createHoliday,
  queryHolidays,
  getHolidayById,
  getHolidaysInRange,
  updateHolidayById,
  deleteHolidayById,
  isHoliday,
};
