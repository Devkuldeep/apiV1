const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { salaryValidation } = require('../../../validations');
const { salaryController } = require('../../../controllers');

const router = express.Router();

// Routes for admins and managers
router
  .route('/')
  .post(authenticate, authorize(['admin', 'manager']), validate(salaryValidation.createSalary), salaryController.createSalary)
  .get(authenticate, authorize(['admin', 'manager']), validate(salaryValidation.getSalaries), salaryController.getSalaries);

// Routes for current user's salary
router.route('/me').get(authenticate, salaryController.getMySalary);
router.route('/me/calculate').get(authenticate, salaryController.calculateSalary);

// Routes for specific user's salary (admin/manager only)
router.route('/user/:userId/active').get(authenticate, authorize(['admin', 'manager']), validate(salaryValidation.getActiveSalary), salaryController.getActiveSalary);
router.route('/user/:userId/history').get(authenticate, authorize(['admin', 'manager']), validate(salaryValidation.getUserSalaryHistory), salaryController.getUserSalaryHistory);
router.route('/user/:userId/calculate').get(authenticate, authorize(['admin', 'manager']), validate(salaryValidation.calculateSalary), salaryController.calculateSalary);

// Routes for specific salary
router
  .route('/:salaryId')
  .get(authenticate, authorize(['admin', 'manager']), validate(salaryValidation.getSalary), salaryController.getSalary)
  .patch(authenticate, authorize(['admin', 'manager']), validate(salaryValidation.updateSalary), salaryController.updateSalary)
  .delete(authenticate, authorize(['admin']), validate(salaryValidation.deleteSalary), salaryController.deleteSalary);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Salaries
 *   description: Salary management and retrieval
 */
