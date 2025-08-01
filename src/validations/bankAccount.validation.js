const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createBankAccount = {
  body: Joi.object().keys({
    user: Joi.string().custom(objectId).optional(),
    accountHolderName: Joi.string().required().trim(),
    accountNumber: Joi.string().required().trim(),
    bankName: Joi.string().required().trim(),
    branchName: Joi.string().required().trim(),
    ifscCode: Joi.string().required().trim(),
    accountType: Joi.string().valid('savings', 'current', 'salary').default('savings'),
    isVerified: Joi.boolean().default(false),
    isDefault: Joi.boolean().default(false),
  }),
};

const getBankAccounts = {
  query: Joi.object().keys({
    user: Joi.string().custom(objectId),
    bankName: Joi.string(),
    accountType: Joi.string().valid('savings', 'current', 'salary'),
    isVerified: Joi.boolean(),
    isDefault: Joi.boolean(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getBankAccount = {
  params: Joi.object().keys({
    bankAccountId: Joi.string().custom(objectId).required(),
  }),
};

const getUserBankAccounts = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId).required(),
  }),
};

const getDefaultBankAccount = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId).optional(),
  }),
};

const updateBankAccount = {
  params: Joi.object().keys({
    bankAccountId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      accountHolderName: Joi.string().trim(),
      accountNumber: Joi.string().trim(),
      bankName: Joi.string().trim(),
      branchName: Joi.string().trim(),
      ifscCode: Joi.string().trim(),
      accountType: Joi.string().valid('savings', 'current', 'salary'),
      isVerified: Joi.boolean(),
      isDefault: Joi.boolean(),
    })
    .min(1),
};

const deleteBankAccount = {
  params: Joi.object().keys({
    bankAccountId: Joi.string().custom(objectId).required(),
  }),
};

const verifyBankAccount = {
  params: Joi.object().keys({
    bankAccountId: Joi.string().custom(objectId).required(),
  }),
};

module.exports = {
  createBankAccount,
  getBankAccounts,
  getBankAccount,
  getUserBankAccounts,
  getDefaultBankAccount,
  updateBankAccount,
  deleteBankAccount,
  verifyBankAccount,
};
