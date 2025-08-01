const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const performanceSchema = mongoose.Schema(
  {
    // User being evaluated
    userId: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
    // User conducting the evaluation
    evaluatorId: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
    // Review period
    reviewPeriod: {
      startDate: {
        type: Date,
        required: true,
      },
      endDate: {
        type: Date,
        required: true,
      },
    },
    // Review type
    reviewType: {
      type: String,
      enum: ['Monthly', 'Quarterly', 'Semi-Annual', 'Annual', 'Project-Based', 'Probation'],
      required: true,
    },
    // Overall rating
    overallRating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    // Performance metrics
    metrics: [
      {
        name: {
          type: String,
          required: true,
          trim: true,
        },
        category: {
          type: String,
          enum: ['Productivity', 'Quality', 'Communication', 'Teamwork', 'Leadership', 'Technical', 'Customer Service', 'Innovation', 'Reliability', 'Other'],
          required: true,
        },
        rating: {
          type: Number,
          required: true,
          min: 1,
          max: 5,
        },
        weight: {
          type: Number,
          default: 1,
          min: 0,
          max: 10,
        },
        comments: {
          type: String,
          trim: true,
        },
      },
    ],
    // Achievements
    achievements: [
      {
        title: {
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
        },
      },
    ],
    // Areas of strength
    strengths: [
      {
        type: String,
        trim: true,
      },
    ],
    // Areas for improvement
    areasForImprovement: [
      {
        type: String,
        trim: true,
      },
    ],
    // Goals for next review period
    goals: [
      {
        title: {
          type: String,
          required: true,
          trim: true,
        },
        description: {
          type: String,
          trim: true,
        },
        targetDate: {
          type: Date,
        },
        status: {
          type: String,
          enum: ['Not Started', 'In Progress', 'Completed', 'Deferred'],
          default: 'Not Started',
        },
        metrics: {
          type: String,
          trim: true,
        },
      },
    ],
    // Training recommendations
    trainingRecommendations: [
      {
        type: String,
        trim: true,
      },
    ],
    // Overall feedback
    feedback: {
      type: String,
      required: true,
      trim: true,
    },
    // Employee comments/response
    employeeResponse: {
      comments: {
        type: String,
        trim: true,
      },
      acknowledgementDate: {
        type: Date,
      },
    },
    // Status of the review
    status: {
      type: String,
      enum: ['Draft', 'Submitted', 'In Review', 'Acknowledged', 'Completed'],
      default: 'Draft',
    },
    // Department/team
    department: {
      type: String,
      trim: true,
    },
    // Position/role at time of review
    position: {
      type: String,
      trim: true,
    },
    // Attachments or supporting documents
    attachments: [
      {
        name: {
          type: String,
          trim: true,
        },
        url: {
          type: String,
          trim: true,
        },
        uploadDate: {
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

// Add indexes for common queries
performanceSchema.index({ userId: 1, 'reviewPeriod.startDate': -1 });
performanceSchema.index({ evaluatorId: 1 });
performanceSchema.index({ status: 1 });
performanceSchema.index({ reviewType: 1 });

// Add plugins
performanceSchema.plugin(toJSON);
performanceSchema.plugin(paginate);

/**
 * @typedef Performance
 */
const Performance = mongoose.model('Performance', performanceSchema);

module.exports = Performance;
