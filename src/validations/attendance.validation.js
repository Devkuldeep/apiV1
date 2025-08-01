const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createAttendance = {
  body: Joi.object().keys({
    userId: Joi.string().optional().min(0),
    date: Joi.date().required(),
    checkIn: Joi.date(),
    checkOut: Joi.date(),
    status: Joi.string().valid('Present', 'Absent', 'Half Day', 'Late'),
    notes: Joi.string().optional().min(0),
    location: Joi.object()
      .keys({
        latt: Joi.number().required(),
        long: Joi.number().required(),
      })
      .required(),
  }),
};

const getAttendances = {
  query: Joi.object().keys({
    userId: Joi.string().custom(objectId),
    date: Joi.date().iso(),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso(),
    status: Joi.string().valid('Present', 'Absent', 'Half Day', 'Late'),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getAttendance = {
  params: Joi.object().keys({
    attendanceId: Joi.string().custom(objectId).required(),
  }),
};

const updateAttendance = {
  params: Joi.object().keys({
    attendanceId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      userId: Joi.string().optional().min(0),
      checkIn: Joi.date(),
      checkOut: Joi.date(),
      date: Joi.date(),
      status: Joi.string().valid('Present', 'Absent', 'Half Day', 'Late'),
      notes: Joi.string(),
      location: Joi.object().keys({
        latt: Joi.number(),
        long: Joi.number(),
      }),
    })
    .min(1),
};

const deleteAttendance = {
  params: Joi.object().keys({
    attendanceId: Joi.string().custom(objectId).required(),
  }),
};

const getUserAttendanceReport = {
  query: Joi.object().keys({
    userId: Joi.string().custom(objectId),
    startDate: Joi.date().required(),
    endDate: Joi.date().required().min(Joi.ref('startDate')),
  }),
};

const getAttendanceStats = {
  query: Joi.object().keys({
    userId: Joi.string().custom(objectId),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso().min(Joi.ref('startDate')),
    period: Joi.string().valid('today', 'week', 'month', 'year'),
    department: Joi.string(),
  }),
};

const getCurrentMonthStats = {
  query: Joi.object().keys({
    userId: Joi.string().custom(objectId),
  }),
};

module.exports = {
  createAttendance,
  getAttendances,
  getAttendance,
  updateAttendance,
  deleteAttendance,
  getUserAttendanceReport,
  getAttendanceStats,
  getCurrentMonthStats,
};
