const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { payrollReportValidation } = require('../../../validations');
const { payrollReportController } = require('../../../controllers');

const router = express.Router();

// Routes for admins and managers
router
  .route('/')
  .post(authenticate, authorize(['admin', 'manager']), validate(payrollReportValidation.createPayrollReport), payrollReportController.createPayrollReport)
  .get(authenticate, authorize(['admin', 'manager']), validate(payrollReportValidation.getPayrollReports), payrollReportController.getPayrollReports);

// Routes for specific payroll report
router
  .route('/:reportId')
  .get(authenticate, authorize(['admin', 'manager']), validate(payrollReportValidation.getPayrollReport), payrollReportController.getPayrollReport)
  .patch(authenticate, authorize(['admin', 'manager']), validate(payrollReportValidation.updatePayrollReport), payrollReportController.updatePayrollReport)
  .delete(authenticate, authorize(['admin']), validate(payrollReportValidation.deletePayrollReport), payrollReportController.deletePayrollReport);

// Routes for payroll report actions
router.route('/:reportId/generate').post(authenticate, authorize(['admin', 'manager']), validate(payrollReportValidation.generatePayrollReport), payrollReportController.generatePayrollReport);
router.route('/:reportId/approve').post(authenticate, authorize(['admin']), validate(payrollReportValidation.approvePayrollReport), payrollReportController.approvePayrollReport);
router.route('/:reportId/publish').post(authenticate, authorize(['admin']), validate(payrollReportValidation.publishPayrollReport), payrollReportController.publishPayrollReport);

module.exports = router;
