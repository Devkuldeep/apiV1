const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const transactionSchema = mongoose.Schema(
  {
    transactionId: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      required: true,
      trim: true,
      default: 'USD',
    },
    paymentMethod: {
      type: String,
      enum: ['credit_card', 'debit_card', 'bank_transfer', 'wallet', 'upi', 'crypto', 'other'],
      required: true,
    },
    gateway: {
      type: String,
      enum: ['stripe', 'paypal', 'razorpay', 'paytm', 'coinbase', 'bank', 'other'],
      required: true,
    },
    gatewayTransactionId: {
      type: String,
      trim: true,
    },
    gatewayResponse: {
      type: Object,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
    },
    type: {
      type: String,
      enum: ['payment', 'refund', 'payout', 'transfer'],
      required: true,
    },
    description: {
      type: String,
      trim: true,
    },
    metadata: {
      type: Object,
    },
    relatedTo: {
      model: {
        type: String,
        enum: ['Payroll', 'Invoice', 'Subscription', 'Order', 'Other'],
      },
      id: {
        type: mongoose.SchemaTypes.ObjectId,
      },
    },
    sender: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
    },
    recipient: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
    },
    fees: {
      type: Number,
      min: 0,
      default: 0,
    },
    errorMessage: {
      type: String,
      trim: true,
    },
    refundedAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    refundReason: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// Add indexes for common queries
transactionSchema.index({ transactionId: 1 });
transactionSchema.index({ gateway: 1, gatewayTransactionId: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ sender: 1 });
transactionSchema.index({ recipient: 1 });
transactionSchema.index({ 'relatedTo.model': 1, 'relatedTo.id': 1 });
transactionSchema.index({ createdAt: 1 });

// add plugins
transactionSchema.plugin(toJSON);
transactionSchema.plugin(paginate);

/**
 * @typedef Transaction
 */
const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;
