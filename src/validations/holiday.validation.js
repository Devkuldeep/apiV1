const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createHoliday = {
  body: Joi.object().keys({
    name: Joi.string().required().trim(),
    description: Joi.string().optional().min(0),
    date: Joi.date().required(),
    type: Joi.string().valid('National', 'Religious', 'Company', 'Optional').required(),
    isRecurringYearly: Joi.boolean(),
    affectsAttendance: Joi.boolean(),
  }),
};

const getHolidays = {
  query: Joi.object().keys({
    name: Joi.string(),
    type: Joi.string().valid('National', 'Religious', 'Company', 'Optional'),
    date: Joi.date(),
    isRecurringYearly: Joi.boolean(),
    affectsAttendance: Joi.boolean(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getHoliday = {
  params: Joi.object().keys({
    holidayId: Joi.string().custom(objectId).required(),
  }),
};

const updateHoliday = {
  params: Joi.object().keys({
    holidayId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string().trim(),
      description: Joi.string().optional().min(0),
      date: Joi.date(),
      type: Joi.string().valid('National', 'Religious', 'Company', 'Optional'),
      isRecurringYearly: Joi.boolean(),
      affectsAttendance: Joi.boolean(),
    })
    .min(1),
};

const deleteHoliday = {
  params: Joi.object().keys({
    holidayId: Joi.string().custom(objectId).required(),
  }),
};

const getHolidaysInRange = {
  query: Joi.object().keys({
    startDate: Joi.date().required(),
    endDate: Joi.date().required().min(Joi.ref('startDate')),
  }),
};

module.exports = {
  createHoliday,
  getHolidays,
  getHoliday,
  updateHoliday,
  deleteHoliday,
  getHolidaysInRange,
};
