const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { performanceValidation } = require('../../../validations');
const { performanceController } = require('../../../controllers');

const router = express.Router();

// Performance Routes
router
  .route('/')
  .post(authenticate, authorize(['admin', 'manager']), validate(performanceValidation.createPerformanceReview), performanceController.createPerformanceReview)
  .get(authenticate, validate(performanceValidation.getPerformanceReviews), performanceController.getPerformanceReviews);

router
  .route('/:reviewId')
  .get(authenticate, validate(performanceValidation.getPerformanceReview), performanceController.getPerformanceReview)
  .patch(authenticate, authorize(['admin', 'manager']), validate(performanceValidation.updatePerformanceReview), performanceController.updatePerformanceReview)
  .delete(authenticate, authorize(['admin', 'manager']), validate(performanceValidation.deletePerformanceReview), performanceController.deletePerformanceReview);

router.route('/:reviewId/acknowledge').post(authenticate, validate(performanceValidation.acknowledgePerformanceReview), performanceController.acknowledgePerformanceReview);

router.route('/:reviewId/complete').post(authenticate, authorize(['admin', 'manager']), validate(performanceValidation.completePerformanceReview), performanceController.completePerformanceReview);

router.route('/summary/:userId?').get(authenticate, validate(performanceValidation.getUserPerformanceSummary), performanceController.getUserPerformanceSummary);

module.exports = router;
