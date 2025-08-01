const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { payrollValidation } = require('../../../validations');
const { payrollController } = require('../../../controllers');

const router = express.Router();

router
  .route('/')
  .post(authenticate, authorize(['admin', 'manager']), validate(payrollValidation.createPayroll), payrollController.createPayroll)
  .get(authenticate, authorize(['admin', 'manager']), validate(payrollValidation.getPayrolls), payrollController.getPayrolls);

router.route('/employee').get(authenticate, authorize(['employee', 'admin', 'manager']), validate(payrollValidation.getMyPayrolls), payrollController.getMyPayrolls);

router.route('/employee/summary').get(authenticate, authorize(['employee', 'admin', 'manager']), payrollController.getMyPayrollSummary);

router.route('/employee/yearly').get(authenticate, authorize(['employee', 'admin', 'manager']), validate(payrollValidation.getYearlyPayrollSummary), payrollController.getMyYearlyPayrollSummary);

router.route('/employee/current').get(authenticate, authorize(['employee', 'admin', 'manager']), payrollController.getMyCurrentPayroll);

router
  .route('/employee/:employeeId')
  .get(authenticate, authorize(['admin', 'manager', 'employee', 'admin', 'manager']), validate(payrollValidation.getPayrollByEmployee), payrollController.getPayrollByEmployee);

router.route('/employee/:payrollId/download').get(authenticate, authorize(['employee', 'admin', 'manager']), validate(payrollValidation.downloadPayslip), payrollController.downloadMyPayslip);

router.route('/stats').get(authenticate, authorize(['admin', 'manager']), validate(payrollValidation.getPayrollStats), payrollController.getPayrollStats);

router
  .route('/:payrollId')
  .get(authenticate, authorize(['admin', 'manager', 'employee']), validate(payrollValidation.getPayroll), payrollController.getPayroll)
  .patch(authenticate, authorize(['admin', 'manager']), validate(payrollValidation.updatePayroll), payrollController.updatePayroll)
  .delete(authenticate, authorize(['admin', 'manager']), validate(payrollValidation.deletePayroll), payrollController.deletePayroll);

router.route('/:payrollId/approve').post(authenticate, authorize(['admin', 'manager']), validate(payrollValidation.approvePayroll), payrollController.approvePayroll);

router.route('/:payrollId/process-payment').post(authenticate, authorize(['admin']), validate(payrollValidation.processPayment), payrollController.processPayment);

module.exports = router;
