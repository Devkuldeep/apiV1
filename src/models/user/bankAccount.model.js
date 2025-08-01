const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const bankAccountSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    accountHolderName: {
      type: String,
      required: true,
      trim: true,
    },
    accountNumber: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    bankName: {
      type: String,
      required: true,
      trim: true,
    },
    branchName: {
      type: String,
      required: true,
      trim: true,
    },
    ifscCode: {
      type: String,
      required: true,
      trim: true,
    },
    accountType: {
      type: String,
      enum: ['savings', 'current', 'salary'],
      default: 'savings',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// add plugins
bankAccountSchema.plugin(toJSON);
bankAccountSchema.plugin(paginate);

/**
 * @typedef BankAccount
 */
const BankAccount = mongoose.model('BankAccount', bankAccountSchema);

module.exports = BankAccount;
