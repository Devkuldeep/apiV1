const { Notification, User } = require('../../../models');

/**
 * Create a notification
 * @param {Object} notificationData
 * @returns {Promise<Notification>}
 */
const createNotification = async (notificationData) => {
  return Notification.create(notificationData);
};

/**
 * Create notifications for multiple recipients
 * @param {Array} recipients - Array of user IDs
 * @param {Object} notificationData - Notification data without recipients
 * @returns {Promise<Array<Notification>>}
 */
const createNotificationsForUsers = async (recipients, notificationData) => {
  if (!recipients || recipients.length === 0) {
    return [];
  }

  const notifications = recipients.map((recipientId) => ({
    ...notificationData,
    recipients: [recipientId],
  }));

  return Notification.insertMany(notifications);
};

/**
 * Create notifications for users with specific roles
 * @param {Array} roles - Array of role names
 * @param {Object} notificationData - Notification data without recipients
 * @returns {Promise<Array<Notification>>}
 */
const createNotificationsForRoles = async (roles, notificationData) => {
  if (!roles || roles.length === 0) {
    return [];
  }

  // Find users with the specified roles
  const users = await User.find({ role: { $in: roles } }, '_id');
  const userIds = users.map((user) => user._id);

  if (userIds.length === 0) {
    return [];
  }

  return createNotificationsForUsers(userIds, notificationData);
};

/**
 * Create a notification for all users
 * @param {Object} notificationData - Notification data without recipients
 * @returns {Promise<Notification>}
 */
const createGlobalNotification = async (notificationData) => {
  // Get all user IDs
  const users = await User.find({}, '_id');
  const userIds = users.map((user) => user._id);

  if (userIds.length === 0) {
    return null;
  }

  const notification = {
    ...notificationData,
    recipients: userIds,
    isGlobal: true,
  };

  return Notification.create(notification);
};

/**
 * Mark notification as read
 * @param {ObjectId} notificationId
 * @param {ObjectId} userId
 * @returns {Promise<Notification>}
 */
const markNotificationAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOne({
    _id: notificationId,
    recipients: userId,
    isRead: false,
  });

  if (!notification) {
    return null;
  }

  notification.isRead = true;
  notification.readAt = new Date();
  await notification.save();

  return notification;
};

/**
 * Get user's notifications
 * @param {ObjectId} userId
 * @param {Object} filter - Additional filters
 * @param {Object} options - Query options
 * @returns {Promise<Array<Notification>>}
 */
const getUserNotifications = async (userId, filter = {}, options = {}) => {
  const combinedFilter = {
    recipients: userId,
    ...filter,
  };

  const defaultOptions = {
    sort: { createdAt: -1 },
    ...options,
  };

  return Notification.find(combinedFilter).sort(defaultOptions.sort);
};

/**
 * Get user's unread notifications count
 * @param {ObjectId} userId
 * @returns {Promise<Number>}
 */
const getUnreadNotificationsCount = async (userId) => {
  return Notification.countDocuments({
    recipients: userId,
    isRead: false,
  });
};

module.exports = {
  createNotification,
  createNotificationsForUsers,
  createNotificationsForRoles,
  createGlobalNotification,
  markNotificationAsRead,
  getUserNotifications,
  getUnreadNotificationsCount,
};
