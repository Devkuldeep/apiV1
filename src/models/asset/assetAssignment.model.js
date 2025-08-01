const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const assetAssignmentSchema = mongoose.Schema(
  {
    assetId: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'Asset',
      required: true,
    },
    userId: {
      type: mongoose.SchemaTypes.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedDate: {
      type: Date,
      required: true,
    },
    returnDate: {
      type: Date,
    },
    condition: {
      type: String,
      enum: ['Good', 'Fair', 'Poor', 'Damaged'],
      required: true,
    },
    notes: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// add plugins
assetAssignmentSchema.plugin(toJSON);
assetAssignmentSchema.plugin(paginate);

/**
 * @typedef AssetAssignment
 */
const AssetAssignment = mongoose.model('AssetAssignment', assetAssignmentSchema);

module.exports = AssetAssignment;
