const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { performanceService } = require('../../../services');
const pick = require('../../../utils/pick');

// Performance Review Controllers

const createPerformanceReview = catchAsync(async (req, res) => {
  const review = await performanceService.createPerformanceReview(req.body, req.user.id);
  res.status(httpStatus.CREATED).send(review);
});

const getPerformanceReviews = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['userId', 'evaluatorId', 'reviewType', 'status', 'department']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);

  // Handle date range for review period
  if (req.query.startDate || req.query.endDate) {
    filter.reviewPeriod = {};

    if (req.query.startDate) {
      filter.reviewPeriod.startDate = { $gte: new Date(req.query.startDate) };
    }

    if (req.query.endDate) {
      filter.reviewPeriod.endDate = { $lte: new Date(req.query.endDate) };
    }
  }

  const result = await performanceService.queryPerformanceReviews(filter, options);
  res.send(result);
});

const getPerformanceReview = catchAsync(async (req, res) => {
  const review = await performanceService.getPerformanceReviewById(req.params.reviewId);
  res.send(review);
});

const updatePerformanceReview = catchAsync(async (req, res) => {
  const review = await performanceService.updatePerformanceReviewById(req.params.reviewId, req.body);
  res.send(review);
});

const deletePerformanceReview = catchAsync(async (req, res) => {
  await performanceService.deletePerformanceReviewById(req.params.reviewId);
  res.status(httpStatus.NO_CONTENT).send();
});

const acknowledgePerformanceReview = catchAsync(async (req, res) => {
  const review = await performanceService.acknowledgePerformanceReview(req.params.reviewId, req.body, req.user.id);
  res.send(review);
});

const completePerformanceReview = catchAsync(async (req, res) => {
  const review = await performanceService.completePerformanceReview(req.params.reviewId, req.user.id);
  res.send(review);
});

const getUserPerformanceSummary = catchAsync(async (req, res) => {
  const userId = req.params.userId || req.user.id;
  const summary = await performanceService.getUserPerformanceSummary(userId);
  res.send(summary);
});

module.exports = {
  // Performance functions
  createPerformanceReview,
  getPerformanceReviews,
  getPerformanceReview,
  updatePerformanceReview,
  deletePerformanceReview,
  acknowledgePerformanceReview,
  completePerformanceReview,
  getUserPerformanceSummary,
};
