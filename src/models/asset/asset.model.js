const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const assetSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    serialNumber: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    purchaseDate: {
      type: Date,
      required: true,
    },
    purchasePrice: {
      type: Number,
      required: true,
    },
    condition: {
      type: String,
      enum: ['New', 'Good', 'Fair', 'Poor'],
      default: 'New',
    },
    status: {
      type: String,
      enum: ['Available', 'Assigned', 'Maintenance', 'Disposed'],
      default: 'Available',
    },
  },
  {
    timestamps: true,
  },
);

// add plugins
assetSchema.plugin(toJSON);
assetSchema.plugin(paginate);

/**
 * @typedef Asset
 */
const Asset = mongoose.model('Asset', assetSchema);

module.exports = Asset;
