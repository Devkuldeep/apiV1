const httpStatus = require('http-status');
const { Notice, User, Notification } = require('../../../models');
const ApiError = require('../../../utils/ApiError');

/**
 * Create a notice
 * @param {Object} noticeBody
 * @param {ObjectId} userId
 * @returns {Promise<Notice>}
 */
const createNotice = async (noticeBody, userId) => {
  // Create the notice
  const notice = await Notice.create({
    ...noticeBody,
    publishedBy: userId,
  });

  // Create notifications for target audience
  try {
    // Determine target audience based on the notice's targetAudience field
    let targetRole = noticeBody.targetAudience;

    // If targetAudience is not 'all', find users with that role
    if (targetRole && targetRole !== 'all') {
      const users = await User.find({ role: targetRole }, '_id');
      const userIds = users.map((user) => user._id);
      console.log('User IDs: ', userIds);

      if (userIds.length > 0) {
        // Create notification for these users
        const notification = {
          title: notice.title,
          message: `New notice: ${notice.title}`,
          type: 'notice',
          recipients: userIds,
          sender: userId,
          isActionRequired: false,
          actionUrl: `/notices/${notice._id}`,
          relatedTo: {
            model: 'Notice',
            id: notice._id,
          },
        };

        await Notification.create(notification);
      }
    } else if (targetRole === 'all') {
      // For 'all' target audience, get all users
      const users = await User.find({}, '_id');
      const userIds = users.map((user) => user._id);
      console.log('User IDs: ', userIds);
      if (userIds.length > 0) {
        // Create notification for all users
        const notification = {
          title: notice.title,
          message: `New notice: ${notice.title}`,
          type: 'notice',
          recipients: userIds,
          sender: userId,
          isActionRequired: false,
          actionUrl: `/notices/${notice._id}`,
          relatedTo: {
            model: 'Notice',
            id: notice._id,
          },
        };

        await Notification.create(notification);
      }
    }
  } catch (error) {
    console.error('Error creating notifications for notice:', error);
    // Don't fail the notice creation if notification creation fails
  }

  return notice;
};

/**
 * Query for notices
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryNotices = async (filter, options) => {
  // Process text search fields
  const processedFilter = { ...filter };

  // Handle text search for title (case-insensitive partial match)
  if (processedFilter.title) {
    processedFilter.title = { $regex: processedFilter.title, $options: 'i' };
  }

  // Remove startDate and endDate from the filter as they're handled specially in the controller
  delete processedFilter.startDate;
  delete processedFilter.endDate;

  console.log('Processed filter:', processedFilter);

  const notices = await Notice.paginate(processedFilter, options);
  return notices;
};

/**
 * Get notice by id
 * @param {ObjectId} id
 * @returns {Promise<Notice>}
 */
const getNoticeById = async (id) => {
  return Notice.findById(id);
};

/**
 * Update notice by id
 * @param {ObjectId} noticeId
 * @param {Object} updateBody
 * @returns {Promise<Notice>}
 */
const updateNoticeById = async (noticeId, updateBody) => {
  const notice = await getNoticeById(noticeId);
  if (!notice) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Notice not found');
  }

  // Check if targetAudience is being updated
  const targetAudienceChanged = updateBody.targetAudience && updateBody.targetAudience !== notice.targetAudience;

  // Update the notice
  Object.assign(notice, updateBody);
  await notice.save();

  // If targetAudience changed, create new notifications for the new target audience
  if (targetAudienceChanged) {
    try {
      let targetRole = notice.targetAudience;

      // If targetAudience is not 'all', find users with that role
      if (targetRole && targetRole !== 'all') {
        const users = await User.find({ role: targetRole }, '_id');
        const userIds = users.map((user) => user._id);
        console.log('User IDs: ', userIds);

        if (userIds.length > 0) {
          // Create notification for these users
          const notification = {
            title: notice.title,
            message: `Updated notice: ${notice.title}`,
            type: 'notice',
            recipients: userIds,
            sender: notice.publishedBy,
            isActionRequired: false,
            actionUrl: `/notices/${notice._id}`,
            relatedTo: {
              model: 'Notice',
              id: notice._id,
            },
          };

          await Notification.create(notification);
        }
      } else if (targetRole === 'all') {
        // For 'all' target audience, get all users
        const users = await User.find({}, '_id');
        const userIds = users.map((user) => user._id);
        console.log('User IDs: ', userIds);
        if (userIds.length > 0) {
          // Create notification for all users
          const notification = {
            title: notice.title,
            message: `Updated notice: ${notice.title}`,
            type: 'notice',
            recipients: userIds,
            sender: notice.publishedBy,
            isActionRequired: false,
            actionUrl: `/notices/${notice._id}`,
            relatedTo: {
              model: 'Notice',
              id: notice._id,
            },
          };

          await Notification.create(notification);
        }
      }
    } catch (error) {
      console.error('Error creating notifications for updated notice:', error);
      // Don't fail the notice update if notification creation fails
    }
  }

  return notice;
};

/**
 * Delete notice by id
 * @param {ObjectId} noticeId
 * @returns {Promise<Notice>}
 */
const deleteNoticeById = async (noticeId) => {
  const notice = await getNoticeById(noticeId);
  if (!notice) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Notice not found');
  }
  await Notice.deleteOne({ _id: noticeId });
  return notice;
};

/**
 * Get active notices for a user based on role
 * @param {ObjectId} userId
 * @returns {Promise<Notice[]>}
 */
const getUserNotices = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const currentDate = new Date();

  const allNotice = await Notice.find({
    $and: [
      { isActive: true },
      {
        $or: [{ targetAudience: 'all' }, { targetAudience: user.role.toLowerCase() }],
      },
      {
        $or: [{ endDate: { $exists: false } }, { endDate: { $gt: currentDate } }],
      },
      { startDate: { $lte: currentDate } },
    ],
  }).sort({ isPinned: -1, priority: -1, createdAt: -1 });
  return allNotice;
};

/**
 * Mark notice as read by user
 * @param {ObjectId} noticeId
 * @param {ObjectId} userId
 * @returns {Promise<Notice>}
 */
const markNoticeAsRead = async (noticeId, userId) => {
  const notice = await getNoticeById(noticeId);
  if (!notice) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Notice not found');
  }

  // Check if user has already viewed this notice
  const alreadyViewed = notice.viewedBy.some((view) => view.user.toString() === userId.toString());

  if (!alreadyViewed) {
    notice.viewCount += 1;
    notice.viewedBy.push({
      user: userId,
      viewedAt: new Date(),
    });
    await notice.save();
  }

  return notice;
};

module.exports = {
  createNotice,
  queryNotices,
  getNoticeById,
  updateNoticeById,
  deleteNoticeById,
  getUserNotices,
  markNoticeAsRead,
};
