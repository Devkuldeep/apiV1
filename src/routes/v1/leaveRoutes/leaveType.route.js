const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { leaveTypeValidation } = require('../../../validations');
const { leaveTypeController } = require('../../../controllers');

const router = express.Router();

router
  .route('/')
  .post(authenticate, authorize(['admin']), validate(leaveTypeValidation.createLeaveType), leaveTypeController.createLeaveType)
  .get(authenticate, validate(leaveTypeValidation.getLeaveTypes), leaveTypeController.getLeaveTypes);

router
  .route('/:leaveTypeId')
  .get(authenticate, validate(leaveTypeValidation.getLeaveType), leaveTypeController.getLeaveType)
  .patch(authenticate, authorize(['admin']), validate(leaveTypeValidation.updateLeaveType), leaveTypeController.updateLeaveType)
  .delete(authenticate, authorize(['admin']), validate(leaveTypeValidation.deleteLeaveType), leaveTypeController.deleteLeaveType);

module.exports = router;
