const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createPayrollReport = {
  body: Joi.object().keys({
    title: Joi.string().required().trim(),
    description: Joi.string().trim(),
    reportType: Joi.string().valid('Monthly', 'Quarterly', 'Annual', 'Custom').required(),
    period: Joi.object()
      .keys({
        from: Joi.date().required(),
        to: Joi.date().required().min(Joi.ref('from')),
      })
      .required(),
    department: Joi.string().trim(),
    status: Joi.string().valid('Draft', 'Generated', 'Approved', 'Published').default('Draft'),
    notes: Joi.string().trim(),
  }),
};

const getPayrollReports = {
  query: Joi.object().keys({
    reportType: Joi.string().valid('Monthly', 'Quarterly', 'Annual', 'Custom'),
    status: Joi.string().valid('Draft', 'Generated', 'Approved', 'Published'),
    department: Joi.string(),
    generatedBy: Joi.string().custom(objectId),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getPayrollReport = {
  params: Joi.object().keys({
    reportId: Joi.string().custom(objectId).required(),
  }),
};

const updatePayrollReport = {
  params: Joi.object().keys({
    reportId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      title: Joi.string().trim(),
      description: Joi.string().trim(),
      reportType: Joi.string().valid('Monthly', 'Quarterly', 'Annual', 'Custom'),
      period: Joi.object().keys({
        from: Joi.date().required(),
        to: Joi.date().required().min(Joi.ref('from')),
      }),
      department: Joi.string().trim(),
      notes: Joi.string().trim(),
    })
    .min(1),
};

const deletePayrollReport = {
  params: Joi.object().keys({
    reportId: Joi.string().custom(objectId).required(),
  }),
};

const generatePayrollReport = {
  params: Joi.object().keys({
    reportId: Joi.string().custom(objectId).required(),
  }),
};

const approvePayrollReport = {
  params: Joi.object().keys({
    reportId: Joi.string().custom(objectId).required(),
  }),
};

const publishPayrollReport = {
  params: Joi.object().keys({
    reportId: Joi.string().custom(objectId).required(),
  }),
};

module.exports = {
  createPayrollReport,
  getPayrollReports,
  getPayrollReport,
  updatePayrollReport,
  deletePayrollReport,
  generatePayrollReport,
  approvePayrollReport,
  publishPayrollReport,
};
