const httpStatus = require('http-status');
const { Leave, LeaveType, User, Notification } = require('../../../models');
const ApiError = require('../../../utils/ApiError');
const notificationService = require('../notificationServices/notification.service');

/**
 * Calculate leave duration in days
 * @param {Date} startDate
 * @param {Date} endDate
 * @param {boolean} halfDay
 * @returns {number}
 */
const calculateLeaveDuration = (startDate, endDate, halfDay) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end dates
  return halfDay ? diffDays - 0.5 : diffDays;
};

/**
 * Create a leave request
 * @param {Object} leaveBody
 * @param {ObjectId} userId
 * @returns {Promise<Leave>}
 */
const createLeave = async (leaveBody, userId) => {
  // Get leave type to check if it exists and get allowed days
  const leaveType = await LeaveType.findById(leaveBody.leaveType);
  if (!leaveType) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Leave type not found');
  }

  // Calculate leave duration
  const duration = calculateLeaveDuration(leaveBody.startDate, leaveBody.endDate, leaveBody.halfDay || false);

  // Check user's leave balance
  const userLeaveBalance = await getUserLeaveBalance(userId);
  const typeBalance = userLeaveBalance.find((balance) => balance.leaveType._id.toString() === leaveType._id.toString());

  if (!typeBalance || typeBalance.remaining < duration) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Insufficient leave balance');
  }

  // Create leave request
  const leave = await Leave.create({
    ...leaveBody,
    userId, // Ensure userId is set correctly
    duration,
    status: 'Pending', // Match the enum case in the model
  });

  // Create notification for managers/admins about the new leave request
  try {
    // Populate leave type for notification message
    await leave.populate('leaveType');

    // Create notification for managers and admins
    const notificationData = {
      title: 'New Leave Request',
      message: `${leave.userId} has requested ${duration} day(s) of ${leave.leaveType.name} leave from ${new Date(leave.startDate).toLocaleDateString()} to ${new Date(leave.endDate).toLocaleDateString()}`,
      type: 'info',
      category: 'leave',
      sender: userId,
      isActionRequired: true,
      actionUrl: `/leaves/${leave._id}`,
      relatedTo: {
        model: 'Leave',
        id: leave._id,
      },
    };

    // Send notification to managers and admins
    await notificationService.createNotificationsForRoles(['admin', 'manager'], notificationData);
  } catch (error) {
    console.error('Error creating leave request notifications:', error);
    // Don't fail leave creation if notification creation fails
  }

  return leave;
};

/**
 * Query for leaves
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryLeaves = async (filter, options) => {
  // Add populate options to the options object
  if (!options.populate) {
    options.populate = 'leaveType,userId';
  } else {
    options.populate += ',leaveType,userId';
  }

  const leaves = await Leave.paginate(filter, options);
  return leaves;
};

/**
 * Get leave by id
 * @param {ObjectId} id
 * @returns {Promise<Leave>}
 */
const getLeaveById = async (id) => {
  return Leave.findById(id).populate('leaveType').populate('userId', 'fullName email');
};

/**
 * Update leave by id
 * @param {ObjectId} leaveId
 * @param {Object} updateBody
 * @param {ObjectId} userId
 * @returns {Promise<Leave>}
 */
const updateLeaveById = async (leaveId, updateBody, userId) => {
  const leave = await getLeaveById(leaveId);
  if (!leave) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Leave not found');
  }

  // Only allow updates if leave is in pending status
  if (leave.status !== 'pending') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Cannot update leave that is not in pending status');
  }

  // Only allow the user who created the leave or admin to update it
  if (leave.user._id.toString() !== userId && !(await User.isAdmin(userId))) {
    throw new ApiError(httpStatus.FORBIDDEN, 'You are not authorized to update this leave');
  }

  // If dates are being updated, recalculate duration
  if (updateBody.startDate || updateBody.endDate || updateBody.halfDay !== undefined) {
    const startDate = updateBody.startDate || leave.startDate;
    const endDate = updateBody.endDate || leave.endDate;
    const halfDay = updateBody.halfDay !== undefined ? updateBody.halfDay : leave.halfDay;
    updateBody.duration = calculateLeaveDuration(startDate, endDate, halfDay);
  }

  Object.assign(leave, updateBody);
  await leave.save();
  return leave;
};

/**
 * Delete leave by id
 * @param {ObjectId} leaveId
 * @param {ObjectId} userId
 * @returns {Promise<Leave>}
 */
const deleteLeaveById = async (leaveId, userId) => {
  const leave = await getLeaveById(leaveId);
  if (!leave) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Leave not found');
  }

  // Only allow deletion if leave is in pending status
  if (leave.status !== 'pending') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Cannot delete leave that is not in pending status');
  }

  // Only allow the user who created the leave or admin to delete it
  if (leave.user._id.toString() !== userId && !(await User.isAdmin(userId))) {
    throw new ApiError(httpStatus.FORBIDDEN, 'You are not authorized to delete this leave');
  }

  await leave.remove();
  return leave;
};

/**
 * Approve leave
 * @param {ObjectId} leaveId
 * @param {Object} approvalBody
 * @param {ObjectId} approverId
 * @returns {Promise<Leave>}
 */
const approveLeave = async (leaveId, approverId) => {
  const leave = await getLeaveById(leaveId);
  if (!leave) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Leave not found');
  }

  if (leave.status !== 'Pending') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Leave is not in pending status');
  }

  leave.status = 'Approved';
  leave.approvedBy = approverId;
  leave.approvedAt = new Date();

  await leave.save();

  // Create notification for the leave requester
  try {
    // Populate leave type for notification message
    await leave.populate('leaveType');
    await leave.populate('approvedBy', 'fullName');

    const notificationData = {
      title: 'Leave Request Approved',
      message: `Your request for ${leave.duration} day(s) of ${leave.leaveType.name} leave from ${new Date(leave.startDate).toLocaleDateString()} to ${new Date(leave.endDate).toLocaleDateString()} has been approved by ${leave.approvedBy.fullName}`,
      type: 'success',
      category: 'leave',
      recipients: [leave.userId],
      sender: approverId,
      relatedTo: {
        model: 'Leave',
        id: leave._id,
      },
    };

    await Notification.create(notificationData);
  } catch (error) {
    console.error('Error creating leave approval notification:', error);
    // Don't fail leave approval if notification creation fails
  }

  return leave;
};

/**
 * Reject leave
 * @param {ObjectId} leaveId
 * @param {Object} rejectionBody
 * @param {ObjectId} rejecterId
 * @returns {Promise<Leave>}
 */
const rejectLeave = async (leaveId, rejectionBody, rejecterId) => {
  const leave = await getLeaveById(leaveId);
  if (!leave) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Leave not found');
  }

  if (leave.status !== 'Pending') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Leave is not in pending status');
  }

  leave.status = 'Rejected';
  leave.rejectedBy = rejecterId;
  leave.rejectedAt = new Date();
  leave.comments = rejectionBody.comments;

  await leave.save();

  // Create notification for the leave requester
  try {
    // Populate leave type and rejector for notification message
    await leave.populate('leaveType');
    await leave.populate('rejectedBy', 'fullName');

    const notificationData = {
      title: 'Leave Request Rejected',
      message: `Your request for ${leave.duration} day(s) of ${leave.leaveType.name} leave from ${new Date(leave.startDate).toLocaleDateString()} to ${new Date(leave.endDate).toLocaleDateString()} has been rejected by ${leave.rejectedBy.fullName}`,
      type: 'error',
      category: 'leave',
      recipients: [leave.userId],
      sender: rejecterId,
      relatedTo: {
        model: 'Leave',
        id: leave._id,
      },
    };

    if (leave.comments) {
      notificationData.message += `. Reason: ${leave.comments}`;
    }

    await Notification.create(notificationData);
  } catch (error) {
    console.error('Error creating leave rejection notification:', error);
    // Don't fail leave rejection if notification creation fails
  }

  return leave;
};

/**
 * Cancel leave
 * @param {ObjectId} leaveId
 * @param {Object} cancellationBody
 * @param {ObjectId} userId
 * @returns {Promise<Leave>}
 */
const cancelLeave = async (leaveId, userId) => {
  const leave = await getLeaveById(leaveId);
  console.log('Leaves: ', leave);
  if (!leave) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Leave not found');
  }

  // Only allow cancellation if leave is in pending or approved status
  if (leave.status !== 'Pending' && leave.status !== 'Approved') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Cannot cancel leave that is not in pending or approved status');
  }

  // Only allow the user who created the leave or admin to cancel it
  console.log('Leave User ID: ', leave.userId._id.toString());
  console.log('User ID: ', userId);
  if (leave.userId._id.toString() !== userId.toString()) {
    throw new ApiError(httpStatus.FORBIDDEN, 'You are not authorized to cancel this leave');
  }

  leave.status = 'Cancelled';
  leave.cancelledBy = userId;
  leave.cancelledAt = new Date();
  await leave.save();
  return leave;
};

/**
 * Get user leave balance
 * @param {ObjectId} userId
 * @returns {Promise<Array>}
 */
const getUserLeaveBalance = async (userId) => {
  // Get all leave types
  const leaveTypes = await LeaveType.find();

  // Get all approved leaves for the user in the current year
  const currentYear = new Date().getFullYear();
  const startOfYear = new Date(currentYear, 0, 1);
  const endOfYear = new Date(currentYear, 11, 31);

  const approvedLeaves = await Leave.find({
    userId,
    status: 'Approved',
    startDate: { $gte: startOfYear, $lte: endOfYear },
  }).populate('leaveType');

  // Calculate balance for each leave type
  const balance = leaveTypes.map((leaveType) => {
    // Calculate used days for this leave type
    const usedDays = approvedLeaves.filter((leave) => leave.leaveType._id.toString() === leaveType._id.toString()).reduce((total, leave) => total + leave.duration, 0);

    return {
      leaveType,
      allowed: leaveType.allowedDays,
      used: usedDays,
      remaining: leaveType.allowedDays - usedDays,
    };
  });

  return balance;
};

module.exports = {
  createLeave,
  queryLeaves,
  getLeaveById,
  updateLeaveById,
  deleteLeaveById,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getUserLeaveBalance,
};
