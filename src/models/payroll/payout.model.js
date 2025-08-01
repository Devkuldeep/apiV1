const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const payoutSchema = mongoose.Schema(
  {
    payroll: { type: mongoose.SchemaTypes.ObjectId, ref: 'Payroll', required: true },
    user: { type: mongoose.SchemaTypes.ObjectId, ref: 'User', required: true },
    month: {
      type: String,
      required: true,
      validate: {
        validator: function (v) {
          return /^\d{4}-\d{1,2}$/.test(v);
        },
        message: (props) => `${props.value} is not a valid month format! Use YYYY-MM format.`,
      },
    },
    amountPaid: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ['pending', 'processing', 'paid', 'failed'],
      default: 'pending',
    },
    paidAt: { type: Date },
    transactionRef: { type: String, trim: true },
    paymentMode: {
      type: String,
      enum: ['bank_transfer', 'cheque', 'cash'],
      default: 'bank_transfer',
    },
    remarks: { type: String, trim: true }, // internal-only (not exposed to frontend)
    createdBy: { type: mongoose.SchemaTypes.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

// Add plugin that converts mongoose to json
payoutSchema.plugin(toJSON);
payoutSchema.plugin(paginate);

/**
 * @typedef Payout
 */
const Payout = mongoose.model('Payout', payoutSchema);

module.exports = Payout;
