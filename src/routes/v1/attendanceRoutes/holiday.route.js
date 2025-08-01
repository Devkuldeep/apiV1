const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { holidayValidation } = require('../../../validations');
const { holidayController } = require('../../../controllers');

const router = express.Router();

router
  .route('/')
  .post(authenticate, authorize(['admin', 'manager']), validate(holidayValidation.createHoliday), holidayController.createHoliday)
  .get(authenticate, validate(holidayValidation.getHolidays), holidayController.getHolidays);

router.route('/range').get(authenticate, validate(holidayValidation.getHolidaysInRange), holidayController.getHolidaysInRange);

router
  .route('/:holidayId')
  .get(authenticate, validate(holidayValidation.getHoliday), holidayController.getHoliday)
  .patch(authenticate, authorize(['admin', 'manager']), validate(holidayValidation.updateHoliday), holidayController.updateHoliday)
  .delete(authenticate, authorize(['admin']), validate(holidayValidation.deleteHoliday), holidayController.deleteHoliday);

module.exports = router;
