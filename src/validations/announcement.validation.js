const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createGlobalAnnouncement = {
  body: Joi.object().keys({
    title: Joi.string().required().trim(),
    message: Joi.string().required().trim(),
    isActionRequired: Joi.boolean(),
    actionUrl: Joi.string().uri().when('isActionRequired', {
      is: true,
      then: Joi.required(),
      otherwise: Joi.optional(),
    }),
    expiresAt: Joi.date().greater('now'),
    isPinned: Joi.boolean(),
  }),
};

const createTargetedAnnouncement = {
  body: Joi.object()
    .keys({
      title: Joi.string().required().trim(),
      message: Joi.string().required().trim(),
      recipients: Joi.array().items(Joi.string().custom(objectId)),
      targetRoles: Joi.array().items(Joi.string().valid('user', 'admin', 'manager', 'vendor', 'employee')),
      isActionRequired: Joi.boolean(),
      actionUrl: Joi.string().uri().when('isActionRequired', {
        is: true,
        then: Joi.required(),
        otherwise: Joi.optional(),
      }),
      expiresAt: Joi.date().greater('now'),
      isPinned: Joi.boolean(),
    })
    .custom((value, helpers) => {
      if (!value.recipients && !value.targetRoles) {
        return helpers.message('Either recipients or targetRoles must be provided');
      }
      return value;
    }),
};

const getAnnouncement = {
  params: Joi.object().keys({
    announcementId: Joi.string().custom(objectId),
  }),
};

module.exports = {
  createGlobalAnnouncement,
  createTargetedAnnouncement,
  getAnnouncement,
};
