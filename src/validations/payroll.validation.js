const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createPayroll = {
  body: Joi.object().keys({
    employee: Joi.string().custom(objectId).required(),
    bankAccount: Joi.string().custom(objectId).required(),
    payPeriod: Joi.object()
      .keys({
        from: Joi.date().iso().required(),
        to: Joi.date().iso().greater(Joi.ref('from')),
        month: Joi.number().integer().min(1).max(12).required(),
        year: Joi.number().integer().min(1970).required(),
      })
      .required(),
    basicSalary: Joi.number().min(0).required(),

    allowances: Joi.array()
      .items(
        Joi.object().keys({
          name: Joi.string().required().trim(),
          amount: Joi.number().min(0).required(),
        }),
      )
      .default([]),

    deductions: Joi.array()
      .items(
        Joi.object().keys({
          name: Joi.string().required().trim(),
          amount: Joi.number().min(0).required(),
        }),
      )
      .default([]),

    taxDeducted: Joi.array()
      .items(
        Joi.object().keys({
          name: Joi.string().required().trim(),
          percentage: Joi.number().min(0).max(100).required(),
        }),
      )
      .default([]),

    overtime: Joi.object()
      .keys({
        perHourRate: Joi.number().min(0).optional(),
        hoursWorked: Joi.number().min(0).optional(),
      })
      .default({}),

    paymentDate: Joi.date().iso().optional(),
    paymentReference: Joi.string().trim().optional(),
    remarks: Joi.string().trim().optional(),
  }),
};

const getPayrolls = {
  query: Joi.object().keys({
    employee: Joi.string().custom(objectId),
    status: Joi.string().valid('Pending', 'Processing', 'Paid'),
    'payPeriod.from': Joi.date(),
    'payPeriod.to': Joi.date(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getPayroll = {
  params: Joi.object().keys({
    payrollId: Joi.string().custom(objectId).required(),
  }),
};

const updatePayroll = {
  params: Joi.object().keys({
    payrollId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      bankAccount: Joi.string().custom(objectId),
      basicSalary: Joi.number().min(0),
      payPeriod: Joi.object()
        .keys({
          from: Joi.date().iso().required(),
          to: Joi.date().iso().greater(Joi.ref('from')),
          month: Joi.number().integer().min(1).max(12).required(),
          year: Joi.number().integer().min(1970).required(),
        })
        .optional(),
      allowances: Joi.array().items(
        Joi.object().keys({
          name: Joi.string().required().trim(),
          amount: Joi.number().min(0).required(),
        }),
      ),
      deductions: Joi.array().items(
        Joi.object().keys({
          name: Joi.string().required().trim(),
          amount: Joi.number().min(0).required(),
        }),
      ),
      grossSalary: Joi.number().min(0),
      netSalary: Joi.number().min(0),
      taxDeducted: Joi.array().items(
        Joi.object().keys({
          name: Joi.string().required().trim(),
          percentage: Joi.number().min(0).required(),
        }),
      ),
      status: Joi.string().valid('Pending', 'Processing', 'Paid'),
      paymentDate: Joi.date().optional(),
      paymentReference: Joi.string().trim(),
      remarks: Joi.string().trim(),
      overtime: Joi.object()
        .keys({
          perHourRate: Joi.number().min(0).optional(),
          hoursWorked: Joi.number().min(0).optional(),
        })
        .optional(),
    })
    .min(1),
};

const deletePayroll = {
  params: Joi.object().keys({
    payrollId: Joi.string().custom(objectId).required(),
  }),
};

const approvePayroll = {
  params: Joi.object().keys({
    payrollId: Joi.string().custom(objectId).required(),
  }),
};

const processPayment = {
  params: Joi.object().keys({
    payrollId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object().keys({
    paymentDate: Joi.date().required(),
    paymentReference: Joi.string().required().trim(),
  }),
};

const getPayrollByEmployee = {
  params: Joi.object().keys({
    employeeId: Joi.string().custom(objectId).required(),
  }),
  query: Joi.object().keys({
    status: Joi.string().valid('Pending', 'Processing', 'Paid'),
    'payPeriod.from': Joi.date(),
    'payPeriod.to': Joi.date(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getPayrollStats = {
  query: Joi.object().keys({
    year: Joi.number().integer().min(1970),
  }),
};

// Employee payroll validations
const getMyPayrolls = {
  query: Joi.object().keys({
    month: Joi.string().pattern(/^\d{4}-\d{1,2}$/), // YYYY-MM format
    year: Joi.number().integer(),
    status: Joi.string().valid('Pending', 'Processing', 'Paid'),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
    'payPeriod.from': Joi.date().iso(),
    'payPeriod.to': Joi.date().iso(),
  }),
};

const getYearlyPayrollSummary = {
  query: Joi.object().keys({
    year: Joi.number().integer().required(),
  }),
};

const downloadPayslip = {
  params: Joi.object().keys({
    payrollId: Joi.string().custom(objectId).required(),
  }),
};

// Export all validation schemas
module.exports = {
  createPayroll,
  getPayrolls,
  getPayroll,
  updatePayroll,
  deletePayroll,
  approvePayroll,
  processPayment,
  getPayrollByEmployee,
  getPayrollStats,
  getMyPayrolls,
  getYearlyPayrollSummary,
  downloadPayslip,
};
