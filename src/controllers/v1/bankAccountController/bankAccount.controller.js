const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { bankAccountService } = require('../../../services');
const pick = require('../../../utils/pick');

const createBankAccount = catchAsync(async (req, res) => {
  // If no user is specified, use the current user's ID
  if (!req.body.user) {
    req.body.user = req.user.id;
  }

  const bankAccount = await bankAccountService.createBankAccount(req.body);
  res.status(httpStatus.CREATED).send(bankAccount);
});

const getBankAccounts = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['user', 'bankName', 'accountType', 'isVerified', 'isDefault']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await bankAccountService.queryBankAccounts(filter, options);
  res.send(result);
});

const getBankAccount = catchAsync(async (req, res) => {
  const bankAccount = await bankAccountService.getBankAccountById(req.params.bankAccountId);
  if (!bankAccount) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'Bank account not found' });
  }
  res.send(bankAccount);
});

const getUserBankAccounts = catchAsync(async (req, res) => {
  const userId = req.params.userId || req.user.id;
  const bankAccounts = await bankAccountService.getBankAccountsByUserId(userId);
  res.send(bankAccounts);
});

const getMyBankAccounts = catchAsync(async (req, res) => {
  const bankAccounts = await bankAccountService.getBankAccountsByUserId(req.user.id);
  res.send(bankAccounts);
});

const getDefaultBankAccount = catchAsync(async (req, res) => {
  const userId = req.params.userId || req.user.id;
  const bankAccount = await bankAccountService.getDefaultBankAccountByUserId(userId);
  if (!bankAccount) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'No default bank account found' });
  }
  res.send(bankAccount);
});

const updateBankAccount = catchAsync(async (req, res) => {
  const bankAccount = await bankAccountService.updateBankAccountById(req.params.bankAccountId, req.body);
  res.send(bankAccount);
});

const deleteBankAccount = catchAsync(async (req, res) => {
  await bankAccountService.deleteBankAccountById(req.params.bankAccountId);
  res.status(httpStatus.NO_CONTENT).send();
});

const verifyBankAccount = catchAsync(async (req, res) => {
  const bankAccount = await bankAccountService.verifyBankAccount(req.params.bankAccountId);
  res.send(bankAccount);
});

module.exports = {
  createBankAccount,
  getBankAccounts,
  getBankAccount,
  getUserBankAccounts,
  getMyBankAccounts,
  getDefaultBankAccount,
  updateBankAccount,
  deleteBankAccount,
  verifyBankAccount,
};
