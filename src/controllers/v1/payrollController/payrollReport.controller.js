const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { payrollReportService } = require('../../../services');
const pick = require('../../../utils/pick');

const createPayrollReport = catchAsync(async (req, res) => {
  // Add the current user as the generator
  req.body.generatedBy = req.user.id;
  const report = await payrollReportService.createPayrollReport(req.body);
  res.status(httpStatus.CREATED).send({
    status: true,
    message: 'Payroll report created successfully',
    data: report,
  });
});

const getPayrollReports = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['reportType', 'status', 'department', 'generatedBy']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await payrollReportService.queryPayrollReports(filter, options);
  res.send(result);
});

const getPayrollReport = catchAsync(async (req, res) => {
  const report = await payrollReportService.getPayrollReportById(req.params.reportId);
  if (!report) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'Payroll report not found' });
  }
  res.send(report);
});

const updatePayrollReport = catchAsync(async (req, res) => {
  const report = await payrollReportService.updatePayrollReportById(req.params.reportId, req.body);
  res.send({
    status: true,
    message: 'Payroll report updated successfully',
    data: report,
  });
});

const deletePayrollReport = catchAsync(async (req, res) => {
  await payrollReportService.deletePayrollReportById(req.params.reportId);
  res.status(httpStatus.NO_CONTENT).send();
});

const generatePayrollReport = catchAsync(async (req, res) => {
  const report = await payrollReportService.generatePayrollReport(req.params.reportId);
  res.send({
    status: true,
    message: 'Payroll report generated successfully',
    data: report,
  });
});

const approvePayrollReport = catchAsync(async (req, res) => {
  const report = await payrollReportService.approvePayrollReport(req.params.reportId, req.user.id);
  res.send({
    status: true,
    message: 'Payroll report approved successfully',
    data: report,
  });
});

const publishPayrollReport = catchAsync(async (req, res) => {
  const report = await payrollReportService.publishPayrollReport(req.params.reportId);
  res.send({
    status: true,
    message: 'Payroll report published successfully',
    data: report,
  });
});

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
