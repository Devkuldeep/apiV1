const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { leaveValidation } = require('../../../validations');
const { leaveController } = require('../../../controllers');

const router = express.Router();

router
  .route('/')
  .post(authenticate, validate(leaveValidation.createLeave), leaveController.createLeave)
  .get(authenticate, authorize(['admin', 'manager']), validate(leaveValidation.getLeaves), leaveController.getLeaves);

router
  .route('/:leaveId')
  .get(authenticate, validate(leaveValidation.getLeave), leaveController.getLeave)
  .patch(authenticate, validate(leaveValidation.updateLeave), leaveController.updateLeave)
  .delete(authenticate, validate(leaveValidation.deleteLeave), leaveController.deleteLeave);

router.route('/user/me').get(authenticate, leaveController.getUserLeaves);
router.route('/balance/me').get(authenticate, leaveController.getUserLeaveBalance);
router.route('/:leaveId/approve').post(authenticate, authorize(['admin', 'manager']), validate(leaveValidation.getLeave), leaveController.approveLeave);
router.route('/:leaveId/reject').post(authenticate, authorize(['admin', 'manager']), validate(leaveValidation.getLeave), leaveController.rejectLeave);
router.route('/:leaveId/cancel').post(authenticate, validate(leaveValidation.getLeave), leaveController.cancelLeave);

module.exports = router;
