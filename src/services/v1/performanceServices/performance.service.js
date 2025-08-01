const httpStatus = require('http-status');
const { Performance, Notification } = require('../../../models');
const ApiError = require('../../../utils/ApiError');

/**
 * Create a performance review
 * @param {Object} performanceData
 * @param {ObjectId} userId - ID of user creating the review
 * @returns {Promise<Performance>}
 */
const createPerformanceReview = async (performanceData, userId) => {
  // Ensure the evaluator is the current user
  const review = await Performance.create({
    ...performanceData,
    evaluatorId: userId,
  });

  // Create notification for the user being evaluated
  try {
    const notification = {
      title: 'New Performance Review',
      message: `A new performance review has been created for you for the period ${new Date(review.reviewPeriod.startDate).toLocaleDateString()} to ${new Date(review.reviewPeriod.endDate).toLocaleDateString()}.`,
      type: 'info',
      category: 'performance',
      recipients: [review.userId],
      sender: userId,
      isActionRequired: true,
      actionUrl: `/performance/reviews/${review._id}`,
      relatedTo: {
        model: 'PerformanceReview',
        id: review._id,
      },
    };

    await Notification.create(notification);
  } catch (error) {
    console.error('Error creating performance review notification:', error);
    // Don't fail review creation if notification creation fails
  }

  return review;
};

/**
 * Query for performance reviews
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryPerformanceReviews = async (filter, options) => {
  options.populateOptions = [
    {
      path: 'userId',
      select: 'fullName email phoneNumber username role isActivated profilePicture department',
    },
    {
      path: 'evaluatorId',
      select: 'fullName email phoneNumber username role isActivated profilePicture department',
    },
  ];

  return Performance.paginate(filter, options);
};

/**
 * Get performance review by id
 * @param {ObjectId} id
 * @returns {Promise<Performance>}
 */
const getPerformanceReviewById = async (id) => {
  const review = await Performance.findById(id)
    .populate('userId', 'fullName email phoneNumber username role isActivated profilePicture department')
    .populate('evaluatorId', 'fullName email phoneNumber username role isActivated profilePicture department');

  if (!review) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Performance review not found');
  }

  return review;
};

/**
 * Update performance review by id
 * @param {ObjectId} reviewId
 * @param {Object} updateBody
 * @returns {Promise<PerformanceReview>}
 */
const updatePerformanceReviewById = async (reviewId, updateBody) => {
  const review = await getPerformanceReviewById(reviewId);

  // Check if status is changing to 'Submitted'
  const isSubmitting = updateBody.status === 'Submitted' && review.status === 'Draft';

  Object.assign(review, updateBody);
  await review.save();

  // If status changed to 'Submitted', notify the user
  if (isSubmitting) {
    try {
      const notification = {
        title: 'Performance Review Submitted',
        message: `Your performance review for the period ${new Date(review.reviewPeriod.startDate).toLocaleDateString()} to ${new Date(review.reviewPeriod.endDate).toLocaleDateString()} has been submitted and is ready for your review.`,
        type: 'info',
        category: 'performance',
        recipients: [review.userId],
        sender: review.evaluatorId,
        isActionRequired: true,
        actionUrl: `/performance/reviews/${review._id}`,
        relatedTo: {
          model: 'PerformanceReview',
          id: review._id,
        },
      };

      await Notification.create(notification);
    } catch (error) {
      console.error('Error creating performance review submission notification:', error);
      // Don't fail review update if notification creation fails
    }
  }

  return review;
};

/**
 * Delete performance review by id
 * @param {ObjectId} reviewId
 * @returns {Promise<PerformanceReview>}
 */
const deletePerformanceReviewById = async (reviewId) => {
  const review = await getPerformanceReviewById(reviewId);

  // Only allow deletion of draft reviews
  if (review.status !== 'Draft') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Only draft reviews can be deleted');
  }

  await review.remove();
  return review;
};

/**
 * Acknowledge performance review by employee
 * @param {ObjectId} reviewId
 * @param {Object} responseData
 * @param {ObjectId} userId - ID of user acknowledging the review
 * @returns {Promise<PerformanceReview>}
 */
const acknowledgePerformanceReview = async (reviewId, responseData, userId) => {
  const review = await getPerformanceReviewById(reviewId);

  // Ensure the user acknowledging is the one being reviewed
  if (review.userId.toString() !== userId.toString()) {
    throw new ApiError(httpStatus.FORBIDDEN, 'You can only acknowledge your own performance reviews');
  }

  // Ensure the review is in a state that can be acknowledged
  if (review.status !== 'Submitted' && review.status !== 'In Review') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'This review cannot be acknowledged at this time');
  }

  // Update the review with employee response
  review.employeeResponse = {
    comments: responseData.comments,
    acknowledgementDate: new Date(),
  };
  review.status = 'Acknowledged';
  await review.save();

  // Notify the evaluator
  try {
    const notification = {
      title: 'Performance Review Acknowledged',
      message: `The performance review for ${review.userId.fullName} has been acknowledged by the employee.`,
      type: 'info',
      category: 'performance',
      recipients: [review.evaluatorId],
      sender: userId,
      isActionRequired: false,
      actionUrl: `/performance/reviews/${review._id}`,
      relatedTo: {
        model: 'PerformanceReview',
        id: review._id,
      },
    };

    await Notification.create(notification);
  } catch (error) {
    console.error('Error creating performance review acknowledgement notification:', error);
    // Don't fail review acknowledgement if notification creation fails
  }

  return review;
};

/**
 * Complete performance review
 * @param {ObjectId} reviewId
 * @param {ObjectId} userId - ID of user completing the review
 * @returns {Promise<PerformanceReview>}
 */
const completePerformanceReview = async (reviewId, userId) => {
  const review = await getPerformanceReviewById(reviewId);

  // Ensure the user completing is the evaluator
  if (review.evaluatorId.toString() !== userId.toString()) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Only the evaluator can complete this review');
  }

  // Ensure the review is in a state that can be completed
  if (review.status !== 'Acknowledged') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'This review cannot be completed at this time');
  }

  // Update the review status
  review.status = 'Completed';
  await review.save();

  // Notify the employee
  try {
    const notification = {
      title: 'Performance Review Completed',
      message: `Your performance review for the period ${new Date(review.reviewPeriod.startDate).toLocaleDateString()} to ${new Date(review.reviewPeriod.endDate).toLocaleDateString()} has been completed.`,
      type: 'info',
      category: 'performance',
      recipients: [review.userId],
      sender: userId,
      isActionRequired: false,
      actionUrl: `/performance/reviews/${review._id}`,
      relatedTo: {
        model: 'PerformanceReview',
        id: review._id,
      },
    };

    await Notification.create(notification);
  } catch (error) {
    console.error('Error creating performance review completion notification:', error);
    // Don't fail review completion if notification creation fails
  }

  return review;
};

/**
 * Get user performance summary
 * @param {ObjectId} userId
 * @returns {Promise<Object>}
 */
const getUserPerformanceSummary = async (userId) => {
  // Get all completed reviews for the user
  const reviews = await Performance.find({
    userId,
    status: 'Completed',
  }).sort({ 'reviewPeriod.endDate': -1 });

  if (reviews.length === 0) {
    return {
      userId,
      averageRating: 0,
      reviewCount: 0,
      latestReview: null,
      ratingTrend: [],
      strengthAreas: [],
      improvementAreas: [],
    };
  }

  // Calculate average rating
  const averageRating = reviews.reduce((sum, review) => sum + review.overallRating, 0) / reviews.length;

  // Get latest review
  const latestReview = reviews[0];

  // Calculate rating trend (last 5 reviews)
  const ratingTrend = reviews
    .slice(0, 5)
    .map((review) => ({
      period: `${new Date(review.reviewPeriod.startDate).toLocaleDateString()} - ${new Date(review.reviewPeriod.endDate).toLocaleDateString()}`,
      rating: review.overallRating,
    }))
    .reverse();

  // Identify common strengths and improvement areas
  const strengthsMap = new Map();
  const improvementAreasMap = new Map();

  reviews.forEach((review) => {
    review.strengths.forEach((strength) => {
      strengthsMap.set(strength, (strengthsMap.get(strength) || 0) + 1);
    });

    review.areasForImprovement.forEach((area) => {
      improvementAreasMap.set(area, (improvementAreasMap.get(area) || 0) + 1);
    });
  });

  // Sort by frequency and get top 5
  const strengthAreas = Array.from(strengthsMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([area]) => area);

  const improvementAreas = Array.from(improvementAreasMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([area]) => area);

  return {
    userId,
    averageRating,
    reviewCount: reviews.length,
    latestReview,
    ratingTrend,
    strengthAreas,
    improvementAreas,
  };
};

module.exports = {
  // Performance functions
  createPerformanceReview,
  queryPerformanceReviews,
  getPerformanceReviewById,
  updatePerformanceReviewById,
  deletePerformanceReviewById,
  acknowledgePerformanceReview,
  completePerformanceReview,
  getUserPerformanceSummary,
};
