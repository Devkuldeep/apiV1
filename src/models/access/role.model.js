const mongoose = require('mongoose');
const { toJSON, paginate } = require('../plugins/index');

const roleSchema = mongoose.Schema(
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
    permissions: [
      {
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'Permission',
      },
    ],
  },
  {
    timestamps: true,
  },
);

// add plugins
roleSchema.plugin(toJSON);
roleSchema.plugin(paginate);

/**
 * @typedef Role
 */
const Role = mongoose.model('Role', roleSchema);

module.exports = Role;
