const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const notificationSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['info', 'success', 'warning', 'error', 'announcement', 'notice'],
      default: 'info',
    },
    category: {
      type: String,
      enum: ['task', 'leave', 'training', 'asset', 'performance', 'urgent', 'regular', 'update', 'attendance'],
    },
    recipients: [
      {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    // For announcements targeting specific roles
    targetRoles: [
      {
        type: String,
        enum: ['user', 'admin', 'manager', 'vendor', 'employee'],
      },
    ],
    // For system-wide announcements
    isGlobal: {
      type: Boolean,
      default: false,
    },
    sender: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
    },
    relatedTo: {
      model: {
        type: String,
        enum: ['Task', 'Leave', 'Training', 'Asset', 'Performance', 'Announcement', 'Notice', 'Event', 'Attendance'],
      },
      id: {
        type: mongoose.SchemaTypes.ObjectId,
      },
    },
    isActionRequired: {
      type: Boolean,
      default: false,
    },
    actionUrl: {
      type: String,
      trim: true,
    },
    // For announcements with expiration
    expiresAt: {
      type: Date,
    },
    // For pinned announcements
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

// add plugins
notificationSchema.plugin(toJSON);
notificationSchema.plugin(paginate);

/**
 * @typedef Notification
 */
const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
