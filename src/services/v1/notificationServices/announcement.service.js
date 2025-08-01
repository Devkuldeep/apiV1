const httpStatus = require('http-status');
const { User, Notification } = require('../../../models/index');
const ApiError = require('../../../utils/ApiError');

/**
 * Create a global announcement for all users
 * @param {Object} announcementBody
 * @param {ObjectId} senderId
 * @returns {Promise<Notification>}
 */
const createGlobalAnnouncement = async (announcementBody, senderId) => {
  // Get all user IDs
  const users = await User.find({}, '_id');
  const userIds = users.map((user) => user._id);

  const announcement = {
    title: announcementBody.title,
    message: announcementBody.message,
    type: 'announcement',
    recipients: userIds,
    sender: senderId,
    isGlobal: true,
    isActionRequired: announcementBody.isActionRequired || false,
    actionUrl: announcementBody.actionUrl,
    expiresAt: announcementBody.expiresAt,
    isPinned: announcementBody.isPinned || false,
    relatedTo: {
      model: 'Announcement',
    },
  };

  return Notification.create(announcement);
};

/**
 * Create an announcement for specific users
 * @param {Object} announcementBody
 * @param {ObjectId} senderId
 * @returns {Promise<Notification>}
 */
const createTargetedAnnouncement = async (announcementBody, senderId) => {
  if (!announcementBody.recipients && !announcementBody.targetRoles) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Either recipients or targetRoles must be provided');
  }

  let recipients = announcementBody.recipients || [];

  // If targetRoles is provided, find all users with those roles
  if (announcementBody.targetRoles && announcementBody.targetRoles.length > 0) {
    const users = await User.find({ role: { $in: announcementBody.targetRoles } }, '_id');
    const roleBasedUserIds = users.map((user) => user._id);

    // Combine with specific recipients if any
    recipients = [...new Set([...recipients, ...roleBasedUserIds])];
  }

  const announcement = {
    title: announcementBody.title,
    message: announcementBody.message,
    type: 'announcement',
    recipients,
    targetRoles: announcementBody.targetRoles,
    sender: senderId,
    isGlobal: false,
    isActionRequired: announcementBody.isActionRequired || false,
    actionUrl: announcementBody.actionUrl,
    expiresAt: announcementBody.expiresAt,
    isPinned: announcementBody.isPinned || false,
    relatedTo: {
      model: 'Announcement',
    },
  };

  return Notification.create(announcement);
};

/**
 * Get active announcements for a user
 * @param {ObjectId} userId
 * @returns {Promise<Notification[]>}
 */
const getUserAnnouncements = async (userId) => {
  const currentDate = new Date();

  return Notification.find({
    recipients: userId,
    type: 'announcement',
    $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: currentDate } }],
  }).sort({ isPinned: -1, createdAt: -1 });
};

module.exports = {
  createGlobalAnnouncement,
  createTargetedAnnouncement,
  getUserAnnouncements,
};
