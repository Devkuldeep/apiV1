const Joi = require('joi');
const { objectId } = require('./custom.validation');

const getAuthLogs = {
  query: Joi.object().keys({
    userId: Joi.string().custom(objectId),
    action: Joi.string(),
    status: Joi.string(),
    ip: Joi.string(),
    device: Joi.string(),
    startDate: Joi.date(),
    endDate: Joi.date(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getAuthLog = {
  params: Joi.object().keys({
    authLogId: Joi.string().custom(objectId).required(),
  }),
};

const deleteAuthLog = {
  params: Joi.object().keys({
    authLogId: Joi.string().custom(objectId).required(),
  }),
};

module.exports = {
  getAuthLogs,
  getAuthLog,
  deleteAuthLog,
};
