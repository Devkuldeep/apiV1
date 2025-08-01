const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const payrollReportSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    reportType: {
      type: String,
      enum: ['Monthly', 'Quarterly', 'Annual', 'Custom'],
      required: true,
    },
    period: {
      from: { type: Date, required: true },
      to: { type: Date, required: true },
    },
    department: {
      type: String,
      trim: true,
    },
    generatedBy: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['Draft', 'Generated', 'Approved', 'Published'],
      default: 'Draft',
    },
    summary: {
      totalEmployees: { type: Number, default: 0 },
      totalGrossSalary: { type: Number, default: 0 },
      totalDeductions: { type: Number, default: 0 },
      totalTaxes: { type: Number, default: 0 },
      totalNetSalary: { type: Number, default: 0 },
    },
    payrolls: [
      {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'Payroll',
      },
    ],
    approvedBy: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
    notes: {
      type: String,
      trim: true,
    },
    reportData: {
      type: Object,
    },
  },
  {
    timestamps: true,
  },
);

// Add indexes for common queries
payrollReportSchema.index({ reportType: 1 });
payrollReportSchema.index({ 'period.from': 1, 'period.to': 1 });
payrollReportSchema.index({ status: 1 });
payrollReportSchema.index({ department: 1 });
payrollReportSchema.index({ generatedBy: 1 });

// Add plugins
payrollReportSchema.plugin(toJSON);
payrollReportSchema.plugin(paginate);

/**
 * @typedef PayrollReport
 */
const PayrollReport = mongoose.model('PayrollReport', payrollReportSchema);

module.exports = PayrollReport;
