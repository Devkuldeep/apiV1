const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createLeave = {
  body: Joi.object().keys({
    userId: Joi.string().custom(objectId).required(),
    leaveType: Joi.string().custom(objectId).required(),
    startDate: Joi.date().required(),
    endDate: Joi.date().min(Joi.ref('startDate')).required(),
    reason: Joi.string().required().trim(),
  }),
};

const getLeaves = {
  query: Joi.object().keys({
    user: Joi.string().custom(objectId),
    leaveType: Joi.string().custom(objectId),
    status: Joi.string().valid('pending', 'approved', 'rejected', 'cancelled'),
    startDate: Joi.date(),
    endDate: Joi.date(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getLeave = {
  params: Joi.object().keys({
    leaveId: Joi.string().custom(objectId).required(),
  }),
};

const updateLeave = {
  params: Joi.object().keys({
    leaveId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      startDate: Joi.date(),
      endDate: Joi.date().min(Joi.ref('startDate')),
      reason: Joi.string().trim(),
    })
    .min(1),
};

const deleteLeave = {
  params: Joi.object().keys({
    leaveId: Joi.string().custom(objectId).required(),
  }),
};

const approveLeave = {
  params: Joi.object().keys({
    leaveId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object().keys({
    comments: Joi.string().trim(),
  }),
};

const rejectLeave = {
  params: Joi.object().keys({
    leaveId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object().keys({
    comments: Joi.string().trim().required(),
  }),
};

const cancelLeave = {
  params: Joi.object().keys({
    leaveId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object().keys({
    comments: Joi.string().trim(),
  }),
};

const getUserLeaveBalance = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId).required(),
  }),
};

module.exports = {
  createLeave,
  getLeaves,
  getLeave,
  updateLeave,
  deleteLeave,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getUserLeaveBalance,
};
