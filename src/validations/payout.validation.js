const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createPayout = {
  body: Joi.object().keys({
    payroll: Joi.string().custom(objectId).required(),
    user: Joi.string().custom(objectId).required(),
    month: Joi.string().pattern(/^\d{4}-\d{1,2}$/),
    amountPaid: Joi.number().min(0),
    status: Joi.string().valid('pending', 'processing', 'paid', 'failed'),
    paidAt: Joi.date().iso(),
    transactionRef: Joi.string().trim(),
    paymentMode: Joi.string().valid('bank_transfer', 'cheque', 'cash'),
    remarks: Joi.string().trim(),
  }),
};

const getPayouts = {
  query: Joi.object().keys({
    user: Joi.string().custom(objectId),
    status: Joi.string().valid('pending', 'processing', 'paid', 'failed'),
    month: Joi.string().pattern(/^\d{4}-\d{1,2}$/),
    paymentMode: Joi.string().valid('bank_transfer', 'cheque', 'cash'),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getPayout = {
  params: Joi.object().keys({
    payoutId: Joi.string().custom(objectId).required(),
  }),
};

const updatePayout = {
  params: Joi.object().keys({
    payoutId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      amountPaid: Joi.number().min(0),
      transactionRef: Joi.string().trim(),
      paymentMode: Joi.string().valid('bank_transfer', 'cheque', 'cash'),
      remarks: Joi.string().trim(),
    })
    .min(1),
};

const deletePayout = {
  params: Joi.object().keys({
    payoutId: Joi.string().custom(objectId).required(),
  }),
};

const updatePayoutStatus = {
  params: Joi.object().keys({
    payoutId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object().keys({
    status: Joi.string().valid('pending', 'processing', 'paid', 'failed').required(),
  }),
};

const getMyPayouts = {
  query: Joi.object().keys({
    status: Joi.string().valid('pending', 'processing', 'paid', 'failed'),
    month: Joi.string().pattern(/^\d{4}-\d{1,2}$/),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getMyPayout = {
  params: Joi.object().keys({
    payoutId: Joi.string().custom(objectId).required(),
  }),
};

module.exports = {
  createPayout,
  getPayouts,
  getPayout,
  updatePayout,
  deletePayout,
  updatePayoutStatus,
  getMyPayouts,
  getMyPayout,
};
