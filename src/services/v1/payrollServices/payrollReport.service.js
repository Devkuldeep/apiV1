const httpStatus = require('http-status');
const { PayrollReport, Payroll } = require('../../../models');
const ApiError = require('../../../utils/ApiError');

/**
 * Create a payroll report
 * @param {Object} reportBody
 * @returns {Promise<PayrollReport>}
 */
const createPayrollReport = async (reportBody) => {
  return PayrollReport.create(reportBody);
};

/**
 * Query for payroll reports
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryPayrollReports = async (filter, options) => {
  const reports = await PayrollReport.paginate(filter, options);
  return reports;
};

/**
 * Get payroll report by id
 * @param {ObjectId} id
 * @returns {Promise<PayrollReport>}
 */
const getPayrollReportById = async (id) => {
  return PayrollReport.findById(id)
    .populate('generatedBy', 'fullName email')
    .populate('approvedBy', 'fullName email')
    .populate({
      path: 'payrolls',
      populate: {
        path: 'employee',
        select: 'fullName email phoneNumber role department',
      },
    });
};

/**
 * Update payroll report by id
 * @param {ObjectId} reportId
 * @param {Object} updateBody
 * @returns {Promise<PayrollReport>}
 */
const updatePayrollReportById = async (reportId, updateBody) => {
  const report = await getPayrollReportById(reportId);
  if (!report) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payroll report not found');
  }

  // Don't allow updating published reports
  if (report.status === 'Published' && !updateBody.notes) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Published reports cannot be modified');
  }

  Object.assign(report, updateBody);
  await report.save();
  return report;
};

/**
 * Delete payroll report by id
 * @param {ObjectId} reportId
 * @returns {Promise<PayrollReport>}
 */
const deletePayrollReportById = async (reportId) => {
  const report = await getPayrollReportById(reportId);
  if (!report) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payroll report not found');
  }

  // Don't allow deleting published or approved reports
  if (report.status === 'Published' || report.status === 'Approved') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Published or approved reports cannot be deleted');
  }

  await PayrollReport.deleteOne({ _id: reportId });
  return report;
};

/**
 * Generate a payroll report
 * @param {ObjectId} reportId
 * @returns {Promise<PayrollReport>}
 */
const generatePayrollReport = async (reportId) => {
  const report = await getPayrollReportById(reportId);
  if (!report) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payroll report not found');
  }

  // Don't regenerate published reports
  if (report.status === 'Published') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Published reports cannot be regenerated');
  }

  // Find all payrolls in the report period
  const payrolls = await Payroll.find({
    paymentDate: {
      $gte: report.period.from,
      $lte: report.period.to,
    },
    ...(report.department && { department: report.department }),
    status: { $in: ['Approved', 'Paid'] },
  }).populate('employee', 'fullName email phoneNumber role department');

  if (payrolls.length === 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'No approved payrolls found for the specified period');
  }

  // Calculate summary
  let totalGrossSalary = 0;
  let totalDeductions = 0;
  let totalTaxes = 0;
  let totalNetSalary = 0;

  payrolls.forEach((payroll) => {
    totalGrossSalary += payroll.grossAmount || 0;
    totalDeductions += payroll.deductions || 0;
    totalTaxes += payroll.tax || 0;
    totalNetSalary += payroll.netAmount || 0;
  });

  // Update report
  report.payrolls = payrolls.map((p) => p._id);
  report.summary = {
    totalEmployees: payrolls.length,
    totalGrossSalary,
    totalDeductions,
    totalTaxes,
    totalNetSalary,
  };
  report.status = 'Generated';
  report.reportData = {
    payrolls: payrolls.map((p) => ({
      id: p._id,
      employee: {
        id: p.employee._id,
        name: p.employee.fullName,
        email: p.employee.email,
        role: p.employee.role,
        department: p.employee.department,
      },
      period: p.period,
      grossAmount: p.grossAmount,
      deductions: p.deductions,
      tax: p.tax,
      netAmount: p.netAmount,
      status: p.status,
      paymentDate: p.paymentDate,
    })),
    departments: [...new Set(payrolls.map((p) => p.employee.department))],
    roles: [...new Set(payrolls.map((p) => p.employee.role))],
  };

  await report.save();
  return report;
};

/**
 * Approve a payroll report
 * @param {ObjectId} reportId
 * @param {ObjectId} approverId
 * @returns {Promise<PayrollReport>}
 */
const approvePayrollReport = async (reportId, approverId) => {
  const report = await getPayrollReportById(reportId);
  if (!report) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payroll report not found');
  }

  // Check if report is in Generated status
  if (report.status !== 'Generated') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Only generated reports can be approved');
  }

  // Update report
  report.status = 'Approved';
  report.approvedBy = approverId;
  report.approvedAt = new Date();
  await report.save();
  return report;
};

/**
 * Publish a payroll report
 * @param {ObjectId} reportId
 * @returns {Promise<PayrollReport>}
 */
const publishPayrollReport = async (reportId) => {
  const report = await getPayrollReportById(reportId);
  if (!report) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payroll report not found');
  }

  // Check if report is in Approved status
  if (report.status !== 'Approved') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Only approved reports can be published');
  }

  // Update report
  report.status = 'Published';
  await report.save();
  return report;
};

module.exports = {
  createPayrollReport,
  queryPayrollReports,
  getPayrollReportById,
  updatePayrollReportById,
  deletePayrollReportById,
  generatePayrollReport,
  approvePayrollReport,
  publishPayrollReport,
};
