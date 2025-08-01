const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const permissionSchema = mongoose.Schema(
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
    module: {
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
permissionSchema.plugin(toJSON);
permissionSchema.plugin(paginate);

/**
 * @typedef Permission
 */
const Permission = mongoose.model('Permission', permissionSchema);

module.exports = Permission;
