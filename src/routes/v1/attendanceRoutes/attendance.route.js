const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { attendanceValidation } = require('../../../validations/index');
const { attendanceController } = require('../../../controllers');

const router = express.Router();

router
  .route('/')
  .post(authenticate, validate(attendanceValidation.createAttendance), attendanceController.createAttendance)
  .get(authenticate, authorize(['admin', 'manager', 'employee']), validate(attendanceValidation.getAttendances), attendanceController.getAttendances);

router.route('/my/today').get(authenticate, attendanceController.getMyTodayAttendance);

router.route('/stats').get(authenticate, authorize(['admin', 'manager']), validate(attendanceValidation.getAttendanceStats), attendanceController.getAttendanceStats);

router.route('/current-month').get(authenticate, validate(attendanceValidation.getCurrentMonthStats), attendanceController.getCurrentMonthStats);

router
  .route('/:attendanceId')
  .get(authenticate, validate(attendanceValidation.getAttendance), attendanceController.getAttendance)
  .patch(authenticate, authorize(['admin', 'manager', 'employee']), validate(attendanceValidation.updateAttendance), attendanceController.updateAttendance)
  .delete(authenticate, authorize(['admin']), validate(attendanceValidation.deleteAttendance), attendanceController.deleteAttendance);

router.route('/report/user').get(authenticate, validate(attendanceValidation.getUserAttendanceReport), attendanceController.getUserAttendanceReport);

module.exports = router;
