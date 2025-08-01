const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const eventSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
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
    location: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ['Meeting', 'Conference', 'Team Building', 'Workshop', 'Other'],
      required: true,
    },
    attendees: [
      {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'User',
      },
    ],
    isCompulsory: {
      type: Boolean,
      default: false,
    },
    affectsAttendance: {
      type: Boolean,
      default: false,
    },
    organizer: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['Scheduled', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
  },
  {
    timestamps: true,
  },
);

// Add indexes for improved query performance
eventSchema.index({ startDate: 1, endDate: 1 });
eventSchema.index({ attendees: 1 });

// Add plugins
eventSchema.plugin(toJSON);
eventSchema.plugin(paginate);

/**
 * @typedef Event
 */
const Event = mongoose.model('Event', eventSchema);

module.exports = Event;
