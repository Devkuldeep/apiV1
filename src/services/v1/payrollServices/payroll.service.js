const httpStatus = require('http-status');
const { Payroll, User, BankAccount, Transaction, Notification } = require('../../../models');
const ApiError = require('../../../utils/ApiError');
// const KekaHRService = require('../../../services/index');
// const config = require('../../../config/config');
const PDFDocument = require('pdfkit');
const moment = require('moment');

/**
 * Create a payroll
 * @param {Object} payrollBody
 * @returns {Promise<Payroll>}
 */
const createPayroll = async (payrollBody) => {
  // Verify employee exists
  const employee = await User.findById(payrollBody.employee);
  if (!employee) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Employee not found');
  }

  // Verify bank account exists and belongs to employee
  const bankAccount = await BankAccount.findOne({
    _id: payrollBody.bankAccount,
    user: payrollBody.employee,
  });
  if (!bankAccount) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Bank account not found or does not belong to employee');
  }

  // Check for existing payroll in the same period
  const existingPayroll = await Payroll.findOne({
    employee: payrollBody.employee,
    // 'payPeriod.from': payrollBody.payPeriod.from,
    // 'payPeriod.to': payrollBody.payPeriod.to,
    'payPeriod.month': payrollBody.payPeriod.month,
    'payPeriod.year': payrollBody.payPeriod.year,
  });

  if (existingPayroll) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Payroll already exists for this employee of this pay period');
  }

  const payroll = await Payroll.create(payrollBody);

  // Create notification for the employee
  try {
    await payroll.populate('employee', 'fullName');

    const notificationData = {
      title: 'Payroll Generated',
      message: `Your payroll for the period ${new Date(payroll.payPeriod.from).toLocaleDateString()} to ${new Date(payroll.payPeriod.to).toLocaleDateString()} has been generated and is pending approval.`,
      type: 'info',
      category: 'update',
      recipients: [payroll.employee._id],
      relatedTo: {
        model: 'Payroll',
        id: payroll._id,
      },
    };

    await Notification.create(notificationData);
  } catch (error) {
    console.error('Error creating payroll notification:', error);
    // Don't fail payroll creation if notification creation fails
  }

  return payroll;
};

/**
 * Query for payrolls
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryPayrolls = async (filter, options) => {
  const processedFilter = { ...filter };

  // Add populate options to the options object
  options.populateOptions = [
    {
      path: 'employee',
      select: 'fullName email phoneNumber username role',
    },
  ];

  // Add sorting by date if not specified
  if (!options.sortBy) {
    options.sortBy = 'date:desc';
  }
  const payrolls = await Payroll.paginate(processedFilter, options);
  return payrolls;
};

/**
 * Get payroll by id
 * @param {ObjectId} id
 * @returns {Promise<Payroll>}
 */
const getPayrollById = async (id) => {
  return Payroll.findById(id).populate('employee', 'fullName email phoneNumber').populate('bankAccount').populate('approvedBy', 'fullName');
};

/**
 * Update payroll by id
 * @param {ObjectId} payrollId
 * @param {Object} updateBody
 * @returns {Promise<Payroll>}
 */
const updatePayrollById = async (payrollId, updateBody) => {
  const payroll = await getPayrollById(payrollId);
  if (!payroll) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payroll not found');
  }

  // Don't allow updates if payroll is already paid
  if (payroll.status === 'Paid' && !updateBody.remarks) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Cannot update a paid payroll');
  }

  // If bank account is being updated, verify it belongs to the employee
  if (updateBody.bankAccount) {
    const bankAccount = await BankAccount.findOne({
      _id: updateBody.bankAccount,
      user: payroll.employee._id,
    });
    if (!bankAccount) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Bank account not found or does not belong to employee');
    }
  }

  Object.assign(payroll, updateBody);
  await payroll.save();
  return payroll;
};

/**
 * Delete payroll by id
 * @param {ObjectId} payrollId
 * @returns {Promise<Payroll>}
 */
const deletePayrollById = async (payrollId) => {
  const payroll = await getPayrollById(payrollId);
  if (!payroll) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payroll not found');
  }

  // Don't allow deletion if payroll is already paid
  if (payroll.status === 'Paid') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Cannot delete a paid payroll');
  }

  await Payroll.deleteOne({ _id: payrollId });
  return payroll;
};

/**
 * Approve payroll by id
 * @param {ObjectId} payrollId
 * @param {ObjectId} approverId
 * @returns {Promise<Payroll>}
 */

const approvePayrollById = async (payrollId, approverId) => {
  const payroll = await getPayrollById(payrollId);
  if (!payroll) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payroll not found');
  }

  if (payroll.status !== 'Pending') {
    throw new ApiError(httpStatus.BAD_REQUEST, `Payroll is already ${payroll.status.toLowerCase()}`);
  }

  payroll.status = 'Processing';
  payroll.approvedBy = approverId;

  await payroll.save();

  await payroll.populate('employee', 'fullName email phoneNumber');
  await payroll.populate('approvedBy', 'fullName role');

  // Create notification for the employee
  try {
    const notificationData = {
      title: 'Payroll Approved',
      message: `Your payroll for the period ${new Date(payroll.payPeriod.from).toLocaleDateString()} to ${new Date(payroll.payPeriod.to).toLocaleDateString()} has been approved and is being processed for payment.`,
      type: 'success',
      category: 'update',
      recipients: [payroll.employee._id],
      sender: approverId,
      relatedTo: {
        model: 'Payroll',
        id: payroll._id,
      },
    };

    await Notification.create(notificationData);
  } catch (error) {
    console.error('Error creating payroll approval notification:', error);
    // Don't fail payroll approval if notification creation fails
  }

  return payroll;
};

/**
 * Process payroll payment
 * @param {ObjectId} payrollId
 * @param {Object} paymentDetails
 * @returns {Promise<Payroll>}
 */

const processPayment = async (payrollId, paymentDetails) => {
  const payroll = await getPayrollById(payrollId);
  if (!payroll) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payroll not found');
  }

  if (payroll.status !== 'Processing') {
    throw new ApiError(httpStatus.BAD_REQUEST, `Payroll must be in Processing status to make payment`);
  }

  const transaction = await Transaction.create({
    transactionId: `PAY-${Date.now()}-${Math.floor(Math.random() * 1000 + 1)}`,
    amount: payroll.netSalary,
    currency: 'INR', // Default currency, can be made configurable
    paymentMethod: 'bank_transfer',
    gateway: 'bank',
    gatewayTransactionId: paymentDetails.paymentReference,
    status: 'completed',
    type: 'payout',
    description: `Salary payment for ${payroll.employee.fullName} for period ${payroll.payPeriod.from.toISOString().split('T')[0]} to ${payroll.payPeriod.to.toISOString().split('T')[0]}`,
    relatedTo: {
      model: 'Payroll',
      id: payroll._id,
    },
    recipient: payroll.employee._id,
  });

  // Update payroll status
  payroll.status = 'Paid';
  payroll.paymentDate = paymentDetails.paymentDate;
  payroll.paymentReference = paymentDetails.paymentReference;
  payroll.transactionId = `PAY-${Date.now()}-${Math.floor(Math.random() * 1000 + 1)}`;
  await payroll.save();

  await payroll.populate('employee', 'fullName email phoneNumber');
  await payroll.populate('approvedBy', 'fullName role');
  await transaction.populate('sender', 'fullName role');
  await transaction.populate('recipient', 'fullName role');

  // Create notification for the employee
  try {
    const notificationData = {
      title: 'Salary Payment Processed',
      message: `Your salary payment of ${payroll.netSalary} ${payroll.currency || 'INR'} for the period ${new Date(payroll.payPeriod.from).toLocaleDateString()} to ${new Date(payroll.payPeriod.to).toLocaleDateString()} has been processed. Reference: ${payroll.paymentReference}`,
      type: 'success',
      category: 'update',
      recipients: [payroll.employee._id],
      isActionRequired: false,
      relatedTo: {
        model: 'Payroll',
        id: payroll._id,
      },
    };

    await Notification.create(notificationData);
  } catch (error) {
    console.error('Error creating salary payment notification:', error);
    // Don't fail payment processing if notification creation fails
  }

  return { payroll, transaction };
};

/**
 * Get payrolls by employee
 * @param {ObjectId} employeeId
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const getPayrollsByEmployee = async (employeeId, filter = {}, options = {}) => {
  // Add employee ID to filter
  const filters = { employee: employeeId, ...filter };

  // Handle month filter if provided
  if (filter.month) {
    const [year, month] = filter.month.split('-').map(Number);
    filters['payPeriod.month'] = month;
    filters['payPeriod.year'] = year;
    delete filters.month;
  }

  // Create custom sort option if not provided
  const customOptions = {
    ...options,
    sortBy: options.sortBy || 'payPeriod.year:desc,payPeriod.month:desc',
  };

  return Payroll.paginate(filters, customOptions);
};

/**
 * Get the current/latest payroll for an employee
 * @param {ObjectId} employeeId - The employee's ID
 * @returns {Promise<Payroll>}
 */
const getCurrentPayroll = async (employeeId) => {
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  // First try to get the current month's payroll
  let payroll = await Payroll.findOne({
    employee: employeeId,
    'payPeriod.month': currentMonth,
    'payPeriod.year': currentYear,
  }).populate('employee bankAccount');

  // If no payroll for current month, get the latest one
  if (!payroll) {
    payroll = await Payroll.findOne({ employee: employeeId }).sort({ 'payPeriod.year': -1, 'payPeriod.month': -1 }).populate('employee bankAccount');
  }

  return payroll;
};

/**
 * Get payroll summary statistics for an employee
 * @param {ObjectId} employeeId - The employee's ID
 * @returns {Promise<Object>} Summary object
 */
const getEmployeePayrollSummary = async (employeeId) => {
  // Verify employee exists
  const employee = await User.findById(employeeId);
  if (!employee) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Employee not found');
  }

  // Get total payrolls
  const totalPayrolls = await Payroll.countDocuments({ employee: employeeId });

  // Get pending payrolls
  const pendingPayrolls = await Payroll.countDocuments({
    employee: employeeId,
    status: 'Pending',
  });

  // Get latest payroll
  const latestPayroll = await Payroll.findOne({ employee: employeeId }).sort({ 'payPeriod.year': -1, 'payPeriod.month': -1 }).select('basicSalary netSalary grossSalary payPeriod status');

  // Get average salary for past 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const salaryHistory = await Payroll.find({
    employee: employeeId,
    createdAt: { $gte: sixMonthsAgo },
  })
    .sort({ 'payPeriod.year': -1, 'payPeriod.month': -1 })
    .select('netSalary payPeriod.month payPeriod.year');

  // Calculate average net salary
  const avgSalary = salaryHistory.length > 0 ? salaryHistory.reduce((sum, payroll) => sum + payroll.netSalary, 0) / salaryHistory.length : 0;

  return {
    totalPayrolls,
    pendingPayrolls,
    paidPayrolls: totalPayrolls - pendingPayrolls,
    latestPayroll,
    averageSalary: avgSalary,
    salaryHistory: salaryHistory.map((p) => ({
      month: p.payPeriod.month,
      year: p.payPeriod.year,
      amount: p.netSalary,
    })),
  };
};

/**
 * Generate a PDF payslip for an employee
 * @param {ObjectId} payrollId - The payroll ID
 * @param {ObjectId} employeeId - The employee's ID
 * @returns {Promise<Buffer>} PDF document as buffer
 */
const generatePayslipPDF = async (payrollId, employeeId) => {
  // Find the payroll and verify it belongs to the employee
  const payroll = await Payroll.findOne({
    _id: payrollId,
    employee: employeeId,
  }).populate('employee bankAccount');

  if (!payroll) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payroll not found or does not belong to this employee');
  }

  // Create a PDF document
  const doc = new PDFDocument();
  const buffers = [];

  doc.on('data', (buffer) => buffers.push(buffer));

  // Add company header
  doc.fontSize(18).text('cruiserverse', { align: 'center' });
  doc.fontSize(12).text('Employee Payslip', { align: 'center' });
  doc.moveDown();

  // Add payroll period
  const periodFrom = moment(payroll.payPeriod.from).format('MMMM DD, YYYY');
  const periodTo = moment(payroll.payPeriod.to).format('MMMM DD, YYYY');
  doc.fontSize(10).text(`Pay Period: ${periodFrom} to ${periodTo}`, { align: 'center' });
  doc.moveDown();

  // Employee details
  doc.fontSize(12).text('Employee Information');
  doc.fontSize(10).text(`Name: ${payroll.employee.fullName}`);
  doc.fontSize(10).text(`Employee ID: ${payroll.employee._id}`);
  if (payroll.employee.designation) {
    doc.fontSize(10).text(`Designation: ${payroll.employee.designation}`);
  }
  doc.moveDown();

  // Earnings
  doc.fontSize(12).text('Earnings');
  doc.fontSize(10).text(`Basic Salary: $${payroll.basicSalary.toFixed(2)}`);

  // Allowances
  if (payroll.allowances && payroll.allowances.length > 0) {
    payroll.allowances.forEach((allowance) => {
      doc.fontSize(10).text(`${allowance.name}: $${allowance.amount.toFixed(2)}`);
    });
  }

  // Overtime
  if (payroll.overtime && payroll.overtime.amount > 0) {
    doc.fontSize(10).text(`Overtime (${payroll.overtime.hoursWorked} hrs): $${payroll.overtime.amount.toFixed(2)}`);
  }

  doc.moveDown();
  doc.fontSize(10).text(`Gross Salary: $${payroll.grossSalary.toFixed(2)}`, { bold: true });
  doc.moveDown();

  // Deductions
  doc.fontSize(12).text('Deductions');

  if (payroll.deductions && payroll.deductions.length > 0) {
    payroll.deductions.forEach((deduction) => {
      doc.fontSize(10).text(`${deduction.name}: $${deduction.amount.toFixed(2)}`);
    });
  }

  if (payroll.taxDeducted && payroll.taxDeducted.length > 0) {
    payroll.taxDeducted.forEach((tax) => {
      doc.fontSize(10).text(`${tax.name} (${tax.percentage}%): $${tax.amount.toFixed(2)}`);
    });
  }

  const totalDeductions = (payroll.deductions || []).reduce((sum, d) => sum + d.amount, 0) + (payroll.taxDeducted || []).reduce((sum, t) => sum + t.amount, 0);

  doc.moveDown();
  doc.fontSize(10).text(`Total Deductions: $${totalDeductions.toFixed(2)}`, { bold: true });
  doc.moveDown();

  // Net salary
  doc.fontSize(12).text(`Net Salary: $${payroll.netSalary.toFixed(2)}`, { bold: true });
  doc.moveDown();

  // Payment details
  if (payroll.status === 'Paid') {
    doc.fontSize(12).text('Payment Information');
    doc.fontSize(10).text(`Payment Date: ${payroll.paymentDate ? moment(payroll.paymentDate).format('MMMM DD, YYYY') : 'N/A'}`);
    doc.fontSize(10).text(`Reference: ${payroll.paymentReference || 'N/A'}`);
    doc.fontSize(10).text(`Transaction ID: ${payroll.transactionId || 'N/A'}`);
    doc.moveDown();
  }

  // Bank details
  if (payroll.bankAccount) {
    doc.fontSize(12).text('Bank Information');
    doc.fontSize(10).text(`Bank: ${payroll.bankAccount.bankName}`);
    doc.fontSize(10).text(`Account: ${payroll.bankAccount.accountNumber.slice(-4).padStart(payroll.bankAccount.accountNumber.length, '*')}`);
    doc.moveDown();
  }

  // Footer
  doc.fontSize(8).text('This is a computer-generated document. No signature is required.', { align: 'center' });
  doc.end();

  return new Promise((resolve) => {
    doc.on('end', () => {
      const pdfBuffer = Buffer.concat(buffers);
      resolve(pdfBuffer);
    });
  });
};

/**
 * Get yearly payroll summary for an employee
 * @param {ObjectId} employeeId - The employee's ID
 * @param {Number} year - The year to get summary for
 * @returns {Promise<Object>} Yearly summary
 */
const getEmployeeYearlyPayrollSummary = async (employeeId, year) => {
  // Verify employee exists
  const employee = await User.findById(employeeId);
  if (!employee) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Employee not found');
  }

  // Get all payrolls for the employee in the specified year
  const payrolls = await Payroll.find({
    employee: employeeId,
    'payPeriod.year': year,
  }).sort({ 'payPeriod.month': 1 });

  // Initialize monthly data
  const monthlyData = Array(12)
    .fill()
    .map(() => ({
      basicSalary: 0,
      grossSalary: 0,
      netSalary: 0,
      deductions: 0,
      status: null,
    }));

  // Fill in the data
  payrolls.forEach((payroll) => {
    const monthIndex = payroll.payPeriod.month - 1; // Convert to 0-based index

    monthlyData[monthIndex] = {
      basicSalary: payroll.basicSalary,
      grossSalary: payroll.grossSalary,
      netSalary: payroll.netSalary,
      deductions: (payroll.deductions || []).reduce((sum, d) => sum + d.amount, 0) + (payroll.taxDeducted || []).reduce((sum, t) => sum + t.amount, 0),
      status: payroll.status,
      payrollId: payroll._id,
    };
  });

  // Calculate yearly totals
  const yearTotals = {
    basicSalary: payrolls.reduce((sum, p) => sum + p.basicSalary, 0),
    grossSalary: payrolls.reduce((sum, p) => sum + p.grossSalary, 0),
    netSalary: payrolls.reduce((sum, p) => sum + p.netSalary, 0),
    deductions: payrolls.reduce((sum, p) => sum + (p.deductions || []).reduce((s, d) => s + d.amount, 0) + (p.taxDeducted || []).reduce((s, t) => s + t.amount, 0), 0),
  };

  // Generate month names
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return {
    year,
    employee: {
      id: employee._id,
      name: employee.fullName,
      designation: employee.designation,
    },
    monthlyData: months.map((name, index) => ({
      month: name,
      monthNumber: index + 1,
      ...monthlyData[index],
    })),
    yearTotals,
  };
};

/**
 * get payrolls stats
 * @param {Object} filter - Mongo filter
 * @returns {Promise<Object>}
 */

const getPayrollStats = async () => {
  const stats = await Payroll.aggregate([
    {
      $facet: {
        totalPayrolls: [{ $count: 'count' }],

        activeEmployees: [{ $group: { _id: '$employee' } }, { $count: 'count' }],

        salaryStats: [
          {
            $group: {
              _id: null,
              totalBasicSalary: { $sum: '$basicSalary' },
              totalNetSalary: { $sum: '$netSalary' },
              avgGrossSalary: { $avg: '$grossSalary' },
              avgNetSalary: { $avg: '$netSalary' },
            },
          },
        ],

        statusCounts: [
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
            },
          },
        ],

        overtimeTotal: [
          {
            $group: {
              _id: null,
              totalOvertime: { $sum: '$overtime.amount' },
            },
          },
        ],

        taxTotal: [
          {
            $unwind: '$taxDeducted',
          },
          {
            $group: {
              _id: null,
              totalTax: { $sum: '$taxDeducted.amount' },
              avgTaxPct: { $avg: '$taxDeducted.percentage' },
            },
          },
        ],

        deductionTotal: [
          { $unwind: '$deductions' },
          {
            $group: {
              _id: null,
              totalDeduction: { $sum: '$deductions.amount' },
            },
          },
        ],

        topEmployees: [
          {
            $group: {
              _id: '$employee',
              totalNet: { $sum: '$netSalary' },
            },
          },
          { $sort: { totalNet: -1 } },
          { $limit: 5 },
          {
            $lookup: {
              from: 'users',
              localField: '_id',
              foreignField: '_id',
              as: 'employee',
            },
          },
          { $unwind: '$employee' },
          {
            $project: {
              _id: 0,
              employeeId: '$employee._id',
              name: '$employee.name',
              totalNet: 1,
            },
          },
        ],

        monthlyPayrolls: [
          {
            $match: {
              'payPeriod.year': new Date().getFullYear(),
            },
          },
          {
            $group: {
              _id: '$payPeriod.month',
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
      },
    },
  ]);

  return stats[0]; // Because aggregate returns an array
};

module.exports = {
  createPayroll,
  queryPayrolls,
  getPayrollById,
  updatePayrollById,
  deletePayrollById,
  approvePayrollById,
  processPayment,
  getPayrollsByEmployee,
  getPayrollStats,
  getCurrentPayroll,
  getEmployeePayrollSummary,
  generatePayslipPDF,
  getEmployeeYearlyPayrollSummary,
};
