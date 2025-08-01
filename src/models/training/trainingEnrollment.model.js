const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const trainingEnrollmentSchema = mongoose.Schema(
  {
    trainingId: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'Training',
      required: true,
    },
    userId: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['Enrolled', 'Completed', 'Cancelled'],
      default: 'Enrolled',
    },
    feedback: {
      type: String,
      trim: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
  },
  {
    timestamps: true,
  },
);

// add plugins
trainingEnrollmentSchema.plugin(toJSON);
trainingEnrollmentSchema.plugin(paginate);

/**
 * @typedef TrainingEnrollment
 */
const TrainingEnrollment = mongoose.model('TrainingEnrollment', trainingEnrollmentSchema);

module.exports = TrainingEnrollment;
