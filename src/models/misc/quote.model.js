const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const quoteSchema = mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    date: {
      type: Date,
      required: false,
      value: Date.now,
    },
    likedBy: [
      {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'User',
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

// add plugins
quoteSchema.plugin(toJSON);
quoteSchema.plugin(paginate);

/**
 * @typedef Quote
 */
const Quote = mongoose.model('Quote', quoteSchema);

module.exports = Quote;
