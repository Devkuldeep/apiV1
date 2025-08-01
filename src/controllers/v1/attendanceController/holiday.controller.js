const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { holidayService } = require('../../../services/index');
const pick = require('../../../utils/pick');

const createHoliday = catchAsync(async (req, res) => {
  const holiday = await holidayService.createHoliday(req.body, req.user.id);
  res.status(httpStatus.CREATED).send(holiday);
});

const getHolidays = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['name', 'type', 'date', 'isRecurringYearly', 'affectsAttendance']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await holidayService.queryHolidays(filter, options);
  res.send(result);
});

const getHoliday = catchAsync(async (req, res) => {
  const holiday = await holidayService.getHolidayById(req.params.holidayId);
  res.send(holiday);
});

const updateHoliday = catchAsync(async (req, res) => {
  const holiday = await holidayService.updateHolidayById(req.params.holidayId, req.body);
  res.send(holiday);
});

const deleteHoliday = catchAsync(async (req, res) => {
  await holidayService.deleteHolidayById(req.params.holidayId);
  res.status(httpStatus.NO_CONTENT).send();
});

const getHolidaysInRange = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;
  const holidays = await holidayService.getHolidaysInRange(new Date(startDate), new Date(endDate));
  res.send(holidays);
});

module.exports = {
  createHoliday,
  getHolidays,
  getHoliday,
  updateHoliday,
  deleteHoliday,
  getHolidaysInRange,
};
