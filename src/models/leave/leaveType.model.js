const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const leaveTypeSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    allowedDays: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// add plugins
leaveTypeSchema.plugin(toJSON);
leaveTypeSchema.plugin(paginate);

/**
 * Check if leave type name is already taken
 * @param {string} name - The leave type name
 * @param {ObjectId} [excludeLeaveTypeId] - The id of the leave type to be excluded
 * @returns {Promise<boolean>}
 */
leaveTypeSchema.statics.isNameTaken = async function (name, excludeLeaveTypeId) {
  const leaveType = await this.findOne({ name, _id: { $ne: excludeLeaveTypeId } });
  return !!leaveType;
};

/**
 * @typedef LeaveType
 */
const LeaveType = mongoose.model('LeaveType', leaveTypeSchema);

module.exports = LeaveType;
