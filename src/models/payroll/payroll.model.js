const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const payrollSchema = mongoose.Schema(
  {
    employee: { type: mongoose.SchemaTypes.ObjectId, ref: 'User', required: true },
    bankAccount: { type: mongoose.SchemaTypes.ObjectId, ref: 'BankAccount', required: true },
    payPeriod: {
      from: { type: Date, required: true },
      to: { type: Date, required: true },
      month: { type: Number, required: true, min: 1, max: 12 },
      year: { type: Number, required: true, min: 1970 },
    },
    basicSalary: { type: Number, required: true, min: 0 },
    allowances: [{ name: { type: String, required: true, trim: true }, amount: { type: Number, min: 0, required: true } }],
    deductions: [{ name: { type: String, required: true, trim: true }, amount: { type: Number, min: 0, required: true } }],
    grossSalary: { type: Number, min: 0 },
    netSalary: { type: Number },
    taxDeducted: [{ name: { type: String, required: true, trim: true }, percentage: { type: Number, min: 0, max: 100, required: true }, amount: { type: Number, min: 0 } }],
    status: { type: String, enum: ['Pending', 'Processing', 'Paid'], default: 'Pending' },

    overtime: {
      perHourRate: { type: Number, min: 0, default: 0 },
      hoursWorked: { type: Number, min: 0, default: 0 },
      amount: { type: Number, min: 0, default: 0 },
    },

    paymentDate: { type: Date },
    paymentReference: { type: String, trim: true },
    remarks: { type: String, trim: true },
    approvedBy: { type: mongoose.SchemaTypes.ObjectId, ref: 'User' },
    transactionId: { type: String, trim: true },
  },
  { timestamps: true },
);

payrollSchema.pre('save', async function (next) {
  if (this.isModified('overtime')) {
    const existingPayroll = await Payroll.findById(this._id);

    if (existingPayroll && existingPayroll.overtime) {
      this.overtime.perHourRate = this.overtime.perHourRate || existingPayroll.overtime.perHourRate;
    }
  }

  //  Step 1: Calculate Overtime Amount
  this.overtime.amount = this.overtime.hoursWorked * this.overtime.perHourRate;

  //  Step 2: Calculate Gross Salary (Basic Salary + Allowances + Overtime)
  const totalAllowances = this.allowances.reduce((sum, allowance) => sum + allowance.amount, 0);
  this.grossSalary = this.basicSalary + totalAllowances + this.overtime.amount;

  //  Step 3: Convert Tax Percentage into Tax Amount
  this.taxDeducted = this.taxDeducted.map((tax) => ({
    ...tax,
    amount: (this.grossSalary * tax.percentage) / 100,
  }));

  //  Step 4: Total Deductions Calculation (Including Tax)
  const totalDeductions = this.deductions.reduce((sum, deduction) => sum + deduction.amount, 0);
  const totalTax = this.taxDeducted.reduce((sum, tax) => sum + tax.amount, 0);

  //  Step 5: Calculate Net Salary
  this.netSalary = this.grossSalary - totalDeductions - totalTax;

  next();
});

// Plugins
payrollSchema.plugin(toJSON);
payrollSchema.plugin(paginate);

const Payroll = mongoose.model('Payroll', payrollSchema);

module.exports = Payroll;
