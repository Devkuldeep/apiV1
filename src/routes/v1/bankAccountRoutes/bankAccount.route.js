const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { bankAccountValidation } = require('../../../validations');
const { bankAccountController } = require('../../../controllers');

const router = express.Router();

// Routes accessible by all authenticated users
router
  .route('/')
  .post(authenticate, validate(bankAccountValidation.createBankAccount), bankAccountController.createBankAccount)
  .get(authenticate, authorize(['admin', 'manager']), validate(bankAccountValidation.getBankAccounts), bankAccountController.getBankAccounts);

// Routes for current user's bank accounts
router.route('/me').get(authenticate, bankAccountController.getMyBankAccounts);
router.route('/me/default').get(authenticate, bankAccountController.getDefaultBankAccount);

// Routes for specific user's bank accounts (admin/manager only)
router.route('/user/:userId').get(authenticate, authorize(['admin', 'manager']), validate(bankAccountValidation.getUserBankAccounts), bankAccountController.getUserBankAccounts);
router.route('/user/:userId/default').get(authenticate, authorize(['admin', 'manager']), validate(bankAccountValidation.getDefaultBankAccount), bankAccountController.getDefaultBankAccount);

// Routes for specific bank account
router
  .route('/:bankAccountId')
  .get(authenticate, validate(bankAccountValidation.getBankAccount), bankAccountController.getBankAccount)
  .patch(authenticate, validate(bankAccountValidation.updateBankAccount), bankAccountController.updateBankAccount)
  .delete(authenticate, validate(bankAccountValidation.deleteBankAccount), bankAccountController.deleteBankAccount);

// Route for verifying bank account (admin only)
router.route('/:bankAccountId/verify').post(authenticate, authorize(['admin']), validate(bankAccountValidation.verifyBankAccount), bankAccountController.verifyBankAccount);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: BankAccounts
 *   description: Bank account management
 */

/**
 * @swagger
 * /bank-accounts:
 *   post:
 *     summary: Create a bank account
 *     description: Users can create their own bank accounts.
 *     tags: [BankAccounts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - accountHolderName
 *               - accountNumber
 *               - bankName
 *               - branchName
 *               - ifscCode
 *             properties:
 *               accountHolderName:
 *                 type: string
 *               accountNumber:
 *                 type: string
 *               bankName:
 *                 type: string
 *               branchName:
 *                 type: string
 *               ifscCode:
 *                 type: string
 *               accountType:
 *                 type: string
 *                 enum: [savings, current, salary]
 *               isDefault:
 *                 type: boolean
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/BankAccount'
 *       "400":
 *         $ref: '#/components/responses/BadRequest'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 */
