const Joi = require('joi');
const { objectId } = require('./custom.validation');

// Performance Review Validations

const createPerformanceReview = {
  body: Joi.object().keys({
    userId: Joi.string().custom(objectId).required(),
    reviewPeriod: Joi.object()
      .keys({
        startDate: Joi.date().required(),
        endDate: Joi.date().required().min(Joi.ref('startDate')),
      })
      .required(),
    reviewType: Joi.string().valid('Monthly', 'Quarterly', 'Semi-Annual', 'Annual', 'Project-Based', 'Probation').required(),
    overallRating: Joi.number().min(1).max(5).required(),
    metrics: Joi.array().items(
      Joi.object().keys({
        name: Joi.string().required(),
        category: Joi.string().valid('Productivity', 'Quality', 'Communication', 'Teamwork', 'Leadership', 'Technical', 'Customer Service', 'Innovation', 'Reliability', 'Other').required(),
        rating: Joi.number().min(1).max(5).required(),
        weight: Joi.number().min(0).max(10),
        comments: Joi.string(),
      }),
    ),
    achievements: Joi.array().items(
      Joi.object().keys({
        title: Joi.string().required(),
        description: Joi.string(),
        date: Joi.date(),
      }),
    ),
    strengths: Joi.array().items(Joi.string()),
    areasForImprovement: Joi.array().items(Joi.string()),
    goals: Joi.array().items(
      Joi.object().keys({
        title: Joi.string().required(),
        description: Joi.string(),
        targetDate: Joi.date(),
        status: Joi.string().valid('Not Started', 'In Progress', 'Completed', 'Deferred'),
        metrics: Joi.string(),
      }),
    ),
    trainingRecommendations: Joi.array().items(Joi.string()),
    feedback: Joi.string().required(),
    department: Joi.string(),
    position: Joi.string(),
    attachments: Joi.array().items(
      Joi.object().keys({
        name: Joi.string().required(),
        url: Joi.string().required(),
        uploadDate: Joi.date(),
      }),
    ),
  }),
};

const getPerformanceReviews = {
  query: Joi.object().keys({
    userId: Joi.string().custom(objectId),
    evaluatorId: Joi.string().custom(objectId),
    reviewType: Joi.string().valid('Monthly', 'Quarterly', 'Semi-Annual', 'Annual', 'Project-Based', 'Probation'),
    status: Joi.string().valid('Draft', 'Submitted', 'In Review', 'Acknowledged', 'Completed'),
    department: Joi.string(),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getPerformanceReview = {
  params: Joi.object().keys({
    reviewId: Joi.string().custom(objectId).required(),
  }),
};

const updatePerformanceReview = {
  params: Joi.object().keys({
    reviewId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      reviewPeriod: Joi.object().keys({
        startDate: Joi.date(),
        endDate: Joi.date().min(Joi.ref('startDate')),
      }),
      reviewType: Joi.string().valid('Monthly', 'Quarterly', 'Semi-Annual', 'Annual', 'Project-Based', 'Probation'),
      overallRating: Joi.number().min(1).max(5),
      metrics: Joi.array().items(
        Joi.object().keys({
          name: Joi.string().required(),
          category: Joi.string().valid('Productivity', 'Quality', 'Communication', 'Teamwork', 'Leadership', 'Technical', 'Customer Service', 'Innovation', 'Reliability', 'Other').required(),
          rating: Joi.number().min(1).max(5).required(),
          weight: Joi.number().min(0).max(10),
          comments: Joi.string(),
        }),
      ),
      achievements: Joi.array().items(
        Joi.object().keys({
          title: Joi.string().required(),
          description: Joi.string(),
          date: Joi.date(),
        }),
      ),
      strengths: Joi.array().items(Joi.string()),
      areasForImprovement: Joi.array().items(Joi.string()),
      goals: Joi.array().items(
        Joi.object().keys({
          title: Joi.string().required(),
          description: Joi.string(),
          targetDate: Joi.date(),
          status: Joi.string().valid('Not Started', 'In Progress', 'Completed', 'Deferred'),
          metrics: Joi.string(),
        }),
      ),
      trainingRecommendations: Joi.array().items(Joi.string()),
      feedback: Joi.string(),
      status: Joi.string().valid('Draft', 'Submitted', 'In Review', 'Acknowledged', 'Completed'),
      department: Joi.string(),
      position: Joi.string(),
      attachments: Joi.array().items(
        Joi.object().keys({
          name: Joi.string().required(),
          url: Joi.string().required(),
          uploadDate: Joi.date(),
        }),
      ),
    })
    .min(1),
};

const deletePerformanceReview = {
  params: Joi.object().keys({
    reviewId: Joi.string().custom(objectId).required(),
  }),
};

const acknowledgePerformanceReview = {
  params: Joi.object().keys({
    reviewId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object().keys({
    comments: Joi.string().required(),
  }),
};

const completePerformanceReview = {
  params: Joi.object().keys({
    reviewId: Joi.string().custom(objectId).required(),
  }),
};

const getUserPerformanceSummary = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId),
  }),
};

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
