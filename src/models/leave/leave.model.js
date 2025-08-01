const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const leaveSchema = mongoose.Schema(
  {
    userId: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
    leaveType: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'LeaveType',
      required: true,
      trim: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Cancelled'],
      default: 'Pending',
    },
    approvedById: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: false,
    },
    duration: {
      type: Number,
      required: true,
    },
    halfDay: {
      type: Boolean,
      default: false,
    },
    comments: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// add plugins
leaveSchema.plugin(toJSON);
leaveSchema.plugin(paginate);

/**
 * @typedef Leave
 */
const Leave = mongoose.model('Leave', leaveSchema);

module.exports = Leave;
