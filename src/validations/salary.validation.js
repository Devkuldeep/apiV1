const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createSalary = {
  body: Joi.object().keys({
    user: Joi.string().custom(objectId).required(),
    baseSalary: Joi.number().min(0).required(),
    effectiveDate: Joi.date().required(),
    currency: Joi.string().trim().default('INR'),
    allowances: Joi.array().items(
      Joi.object().keys({
        name: Joi.string().required().trim(),
        amount: Joi.number().min(0).required(),
        isRecurring: Joi.boolean().default(true),
        description: Joi.string().trim(),
      }),
    ),
    deductions: Joi.array().items(
      Joi.object().keys({
        name: Joi.string().required().trim(),
        amount: Joi.number().min(0).required(),
        isRecurring: Joi.boolean().default(true),
        description: Joi.string().trim(),
      }),
    ),
    taxSettings: Joi.object().keys({
      taxRegime: Joi.string().valid('Old', 'New').default('New'),
      taxDeductions: Joi.array().items(
        Joi.object().keys({
          name: Joi.string().required().trim(),
          percentage: Joi.number().min(0).max(100).required(),
          description: Joi.string().trim(),
        }),
      ),
    }),
    overtimeRate: Joi.number().min(0),
    payrollId: Joi.string().custom(objectId),
    paymentFrequency: Joi.string().valid('Weekly', 'Biweekly', 'Monthly', 'Quarterly').default('Monthly'),
    isActive: Joi.boolean().default(true),
    remark: Joi.string().trim(),
    lastModifiedBy: Joi.string().custom(objectId), // Included to match schema
  }),
};

const getSalaries = {
  query: Joi.object().keys({
    user: Joi.string().custom(objectId),
    isActive: Joi.boolean(),
    effectiveDate: Joi.date(),
    paymentFrequency: Joi.string().valid('Weekly', 'Biweekly', 'Monthly', 'Quarterly'),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getSalary = {
  params: Joi.object().keys({
    salaryId: Joi.string().custom(objectId).required(),
  }),
};

const updateSalary = {
  params: Joi.object().keys({
    salaryId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      baseSalary: Joi.number().min(0),
      effectiveDate: Joi.date(),
      currency: Joi.string().trim(),
      allowances: Joi.array().items(
        Joi.object().keys({
          name: Joi.string().required().trim(),
          amount: Joi.number().min(0).required(),
          isRecurring: Joi.boolean().default(true),
          description: Joi.string().trim(),
        }),
      ),
      deductions: Joi.array().items(
        Joi.object().keys({
          name: Joi.string().required().trim(),
          amount: Joi.number().min(0).required(),
          isRecurring: Joi.boolean().default(true),
          description: Joi.string().trim(),
        }),
      ),
      taxSettings: Joi.object().keys({
        taxRegime: Joi.string().valid('Old', 'New'),
        taxDeductions: Joi.array().items(
          Joi.object().keys({
            name: Joi.string().required().trim(),
            percentage: Joi.number().min(0).max(100).required(),
            description: Joi.string().trim(),
          }),
        ),
      }),
      overtimeRate: Joi.number().min(0),
      paymentFrequency: Joi.string().valid('Weekly', 'Biweekly', 'Monthly', 'Quarterly'),
      isActive: Joi.boolean(),
      remark: Joi.string().trim(),
    })
    .min(1),
};

const deleteSalary = {
  params: Joi.object().keys({
    salaryId: Joi.string().custom(objectId).required(),
  }),
};

const getUserSalaryHistory = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId).required(),
  }),
};

const getActiveSalary = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId).required(),
  }),
};

const calculateSalary = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId).optional(),
  }),
};

module.exports = {
  createSalary,
  getSalaries,
  getSalary,
  getActiveSalary,
  updateSalary,
  deleteSalary,
  getUserSalaryHistory,
  calculateSalary,
};
