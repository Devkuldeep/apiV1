const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const noticeSchema = mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['general', 'important', 'policy', 'event', 'maintenance', 'update'],
      default: 'general',
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium',
    },
    publishedBy: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
    targetAudience: {
      type: String,
      enum: ['all', 'employee', 'manager', 'admin', 'vendor'],
      default: 'all',
    },
    attachments: [
      {
        name: String,
        url: String,
        type: String,
      },
    ],
    startDate: {
      type: Date,
      default: Date.now,
    },
    endDate: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    viewedBy: [
      {
        user: {
          type: mongoose.SchemaTypes.ObjectId,
          ref: 'User',
        },
        viewedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

// Add plugins
noticeSchema.plugin(toJSON);
noticeSchema.plugin(paginate);

/**
 * @typedef Notice
 */
const Notice = mongoose.model('Notice', noticeSchema);

module.exports = Notice;
