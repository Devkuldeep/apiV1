const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const salarySchema = mongoose.Schema(
  {
    user: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
    effectiveDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    baseSalary: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
      trim: true,
    },
    allowances: [
      {
        name: { type: String, required: true, trim: true },
        amount: { type: Number, required: true, min: 0 },
        isRecurring: { type: Boolean, default: true },
        description: { type: String, trim: true },
      },
    ],
    deductions: [
      {
        name: { type: String, required: true, trim: true },
        amount: { type: Number, required: true, min: 0 },
        isRecurring: { type: Boolean, default: true },
        description: { type: String, trim: true },
      },
    ],
    taxSettings: {
      taxRegime: { type: String, enum: ['Old', 'New'], default: 'New' },
      taxDeductions: [
        {
          name: { type: String, required: true, trim: true },
          percentage: { type: Number, required: true, min: 0, max: 100 },
          description: { type: String, trim: true },
        },
      ],
    },
    overtimeRate: {
      type: Number,
      min: 0,
      default: 0,
    },
    paymentFrequency: {
      type: String,
      enum: ['Weekly', 'Biweekly', 'Monthly', 'Quarterly'],
      default: 'Monthly',
    },
    payrollId: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'Payroll',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastModifiedBy: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
    },
    remark: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// Add index for user to ensure quick lookups
salarySchema.index({ user: 1 });

// Add index for effectiveDate to help with historical queries
salarySchema.index({ effectiveDate: -1 });

// add plugins
salarySchema.plugin(toJSON);
salarySchema.plugin(paginate);

/**
 * @typedef Salary
 */
const Salary = mongoose.model('Salary', salarySchema);

module.exports = Salary;
