const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { payoutValidation } = require('../../../validations');
const { payoutController } = require('../../../controllers');

const router = express.Router();

// Admin and manager routes
router
  .route('/')
  .post(authenticate, authorize(['admin', 'manager']), validate(payoutValidation.createPayout), payoutController.createPayout)
  .get(authenticate, authorize(['admin', 'manager']), validate(payoutValidation.getPayouts), payoutController.getPayouts);

router
  .route('/:payoutId')
  .get(authenticate, authorize(['admin', 'manager']), validate(payoutValidation.getPayout), payoutController.getPayout)
  .patch(authenticate, authorize(['admin', 'manager']), validate(payoutValidation.updatePayout), payoutController.updatePayout)
  .delete(authenticate, authorize(['admin', 'manager']), validate(payoutValidation.deletePayout), payoutController.deletePayout);

router.route('/:payoutId/status').patch(authenticate, authorize(['admin', 'manager']), validate(payoutValidation.updatePayoutStatus), payoutController.processPayoutStatus);

// Employee routes
router.route('/employee').get(authenticate, authorize(['employee', 'user']), validate(payoutValidation.getMyPayouts), payoutController.getMyPayouts);

router.route('/employee/:payoutId').get(authenticate, authorize(['employee', 'user']), validate(payoutValidation.getMyPayout), payoutController.getMyPayout);

module.exports = router;
