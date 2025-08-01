const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createLeaveType = {
  body: Joi.object().keys({
    name: Joi.string().required().trim(),
    description: Joi.string().required().trim(),
    allowedDays: Joi.number().integer().min(1).required(),
  }),
};

const getLeaveTypes = {
  query: Joi.object().keys({
    name: Joi.string(),
    isPaid: Joi.boolean(),
    requiresApproval: Joi.boolean(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getLeaveType = {
  params: Joi.object().keys({
    leaveTypeId: Joi.string().custom(objectId).required(),
  }),
};

const updateLeaveType = {
  params: Joi.object().keys({
    leaveTypeId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      name: Joi.string().trim(),
      description: Joi.string().trim(),
      allowedDays: Joi.number().integer().min(1),
    })
    .min(1),
};

const deleteLeaveType = {
  params: Joi.object().keys({
    leaveTypeId: Joi.string().custom(objectId).required(),
  }),
};

module.exports = {
  createLeaveType,
  getLeaveTypes,
  getLeaveType,
  updateLeaveType,
  deleteLeaveType,
};
