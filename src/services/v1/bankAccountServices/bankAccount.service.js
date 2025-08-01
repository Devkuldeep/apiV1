const httpStatus = require('http-status');
const { BankAccount, User } = require('../../../models');
const ApiError = require('../../../utils/ApiError');

/**
 * Create a bank account
 * @param {Object} bankAccountBody
 * @returns {Promise<BankAccount>}
 */
const createBankAccount = async (bankAccountBody) => {
  // Verify user exists
  const user = await User.findById(bankAccountBody.user);
  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User not found');
  }

  // Check if account number is already registered
  const existingAccount = await BankAccount.findOne({ accountNumber: bankAccountBody.accountNumber });
  if (existingAccount) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Account number already registered');
  }

  // If this is set as default, unset any existing default accounts for this user
  if (bankAccountBody.isDefault) {
    await BankAccount.updateMany({ user: bankAccountBody.user, isDefault: true }, { isDefault: false });
  }

  return BankAccount.create(bankAccountBody);
};

/**
 * Query for bank accounts
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryBankAccounts = async (filter, options) => {
  const processedFilter = { ...filter };

  // Add populate options to the options object
  options.populateOptions = [
    {
      path: 'user',
      select: 'fullName email phoneNumber username role',
    },
  ];

  // Add sorting by date if not specified
  if (!options.sortBy) {
    options.sortBy = 'date:desc';
  }
  return await BankAccount.paginate(processedFilter, options);
};

/**
 * Get bank account by id
 * @param {ObjectId} id
 * @returns {Promise<BankAccount>}
 */
const getBankAccountById = async (id) => {
  return BankAccount.findById(id);
};

/**
 * Get bank accounts by user id
 * @param {ObjectId} userId
 * @returns {Promise<BankAccount[]>}
 */
const getBankAccountsByUserId = async (userId) => {
  return BankAccount.find({ user: userId }).populate('user');
};

/**
 * Get default bank account by user id
 * @param {ObjectId} userId
 * @returns {Promise<BankAccount>}
 */
const getDefaultBankAccountByUserId = async (userId) => {
  return BankAccount.findOne({ user: userId, isDefault: true }).populate('user');
};

/**
 * Update bank account by id
 * @param {ObjectId} bankAccountId
 * @param {Object} updateBody
 * @returns {Promise<BankAccount>}
 */
const updateBankAccountById = async (bankAccountId, updateBody) => {
  const bankAccount = await getBankAccountById(bankAccountId);
  if (!bankAccount) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Bank account not found');
  }

  // If account number is being updated, check if it's already in use
  if (updateBody.accountNumber && updateBody.accountNumber !== bankAccount.accountNumber) {
    const existingAccount = await BankAccount.findOne({ accountNumber: updateBody.accountNumber });
    if (existingAccount) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Account number already registered');
    }
  }

  // If this is being set as default, unset any existing default accounts for this user
  if (updateBody.isDefault && updateBody.isDefault !== bankAccount.isDefault) {
    await BankAccount.updateMany({ user: bankAccount.user, _id: { $ne: bankAccountId }, isDefault: true }, { isDefault: false });
  }

  Object.assign(bankAccount, updateBody);
  await bankAccount.save();
  return bankAccount;
};

/**
 * Delete bank account by id
 * @param {ObjectId} bankAccountId
 * @returns {Promise<BankAccount>}
 */
const deleteBankAccountById = async (bankAccountId) => {
  const bankAccount = await getBankAccountById(bankAccountId);
  if (!bankAccount) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Bank account not found');
  }

  await BankAccount.deleteOne({ _id: bankAccountId });
  return bankAccount;
};

/**
 * Verify bank account
 * @param {ObjectId} bankAccountId
 * @returns {Promise<BankAccount>}
 */
const verifyBankAccount = async (bankAccountId) => {
  const bankAccount = await getBankAccountById(bankAccountId);
  if (!bankAccount) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Bank account not found');
  }

  bankAccount.isVerified = true;
  await bankAccount.save();
  return bankAccount;
};

module.exports = {
  createBankAccount,
  queryBankAccounts,
  getBankAccountById,
  getBankAccountsByUserId,
  getDefaultBankAccountByUserId,
  updateBankAccountById,
  deleteBankAccountById,
  verifyBankAccount,
};
