const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const holidaySchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    date: {
      type: Date,
      required: true,
    },
    type: {
      type: String,
      enum: ['National', 'Religious', 'Company', 'Optional'],
      required: true,
    },
    isRecurringYearly: {
      type: Boolean,
      default: false,
    },
    affectsAttendance: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

// Add index for date to improve query performance
holidaySchema.index({ date: 1 });

// Add plugins
holidaySchema.plugin(toJSON);
holidaySchema.plugin(paginate);

/**
 * @typedef Holiday
 */
const Holiday = mongoose.model('Holiday', holidaySchema);

module.exports = Holiday;
