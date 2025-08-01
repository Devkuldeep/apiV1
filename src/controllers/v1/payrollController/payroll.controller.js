const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { payrollService } = require('../../../services');
const pick = require('../../../utils/pick');

const createPayroll = catchAsync(async (req, res) => {
  req.body.approvedBy = req.user.id;
  const payroll = await payrollService.createPayroll(req.body);
  res.status(httpStatus.CREATED).json({ message: 'Payroll created successuflly', payroll });
});

const getPayrolls = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['employee', 'status', 'payPeriod.from', 'payPeriod.to']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await payrollService.queryPayrolls(filter, options);
  res.send(result);
});

const getPayroll = catchAsync(async (req, res) => {
  const payroll = await payrollService.getPayrollById(req.params.payrollId);
  if (!payroll) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'Payroll not found' });
  }
  res.send(payroll);
});

const updatePayroll = catchAsync(async (req, res) => {
  const payroll = await payrollService.updatePayrollById(req.params.payrollId, req.body);
  res.send(payroll);
});

const deletePayroll = catchAsync(async (req, res) => {
  await payrollService.deletePayrollById(req.params.payrollId);
  res.status(httpStatus.NO_CONTENT).send();
});

const approvePayroll = catchAsync(async (req, res) => {
  const payroll = await payrollService.approvePayrollById(req.params.payrollId, req.user.id);
  res.send(payroll);
});

const processPayment = catchAsync(async (req, res) => {
  const result = await payrollService.processPayment(req.params.payrollId, req.body);
  res.send(result);
});

const getPayrollByEmployee = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['status', 'payPeriod.from', 'payPeriod.to']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await payrollService.getPayrollsByEmployee(req.params.employeeId, filter, options);
  res.send(result);
});

const getPayrollStats = catchAsync(async (req, res) => {
  const stats = await payrollService.getPayrollStats();
  res.status(httpStatus.OK).send(stats);
});

// Employee payroll endpoints
const getMyPayrolls = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['status', 'month', 'year', 'payPeriod.from', 'payPeriod.to']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await payrollService.getPayrollsByEmployee(req.user.id, filter, options);
  res.send(result);
});

const getMyCurrentPayroll = catchAsync(async (req, res) => {
  const payroll = await payrollService.getCurrentPayroll(req.user.id);
  if (!payroll) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'Current payroll not found' });
  }
  res.send(payroll);
});

const getMyPayrollSummary = catchAsync(async (req, res) => {
  const summary = await payrollService.getEmployeePayrollSummary(req.user.id);
  res.send(summary);
});

const downloadMyPayslip = catchAsync(async (req, res) => {
  const payslip = await payrollService.generatePayslipPDF(req.params.payrollId, req.user.id);

  // Send the PDF as a download
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="payslip-${req.params.payrollId}.pdf"`);
  res.send(payslip);
});

const getMyYearlyPayrollSummary = catchAsync(async (req, res) => {
  const year = parseInt(req.query.year) || new Date().getFullYear();
  const summary = await payrollService.getEmployeeYearlyPayrollSummary(req.user.id, year);
  res.send(summary);
});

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
  // Employee endpoints
  getMyPayrolls,
  getMyCurrentPayroll,
  getMyPayrollSummary,
  downloadMyPayslip,
  getMyYearlyPayrollSummary,
};
