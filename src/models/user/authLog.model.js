const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const authLogSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      required: true,
      trim: true,
    },
    ip: {
      type: String,
      required: true,
      trim: true,
    },
    device: {
      type: String,
      required: true,
      trim: true,
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// add plugins
authLogSchema.plugin(toJSON);
authLogSchema.plugin(paginate);

/**
 * @typedef AuthLog
 */
const AuthLog = mongoose.model('AuthLog', authLogSchema);

module.exports = AuthLog;
