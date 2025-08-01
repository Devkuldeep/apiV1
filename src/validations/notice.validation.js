const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createNotice = {
  body: Joi.object().keys({
    title: Joi.string().required().trim(),
    content: Joi.string().required().trim(),
    category: Joi.string().valid('general', 'important', 'policy', 'event', 'maintenance', 'update'),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
    targetAudience: Joi.string().valid('all', 'employee', 'manager', 'admin', 'vendor'),
    attachments: Joi.array().items(
      Joi.object({
        name: Joi.string().required(),
        url: Joi.string().required(),
        type: Joi.string().required(),
      }),
    ),
    startDate: Joi.date(),
    endDate: Joi.date().greater(Joi.ref('startDate')),
    isActive: Joi.boolean(),
    isPinned: Joi.boolean(),
  }),
};

const getNotices = {
  query: Joi.object().keys({
    title: Joi.string(),
    category: Joi.string().valid('general', 'important', 'policy', 'event', 'maintenance', 'update'),
    priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
    targetAudience: Joi.string().valid('all', 'employee', 'manager', 'admin', 'vendor'),
    isActive: Joi.string().valid('true', 'false'),
    isPinned: Joi.string().valid('true', 'false'),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getNotice = {
  params: Joi.object().keys({
    noticeId: Joi.string().custom(objectId),
  }),
};

const updateNotice = {
  params: Joi.object().keys({
    noticeId: Joi.string().custom(objectId),
  }),
  body: Joi.object()
    .keys({
      title: Joi.string().trim(),
      content: Joi.string().trim(),
      category: Joi.string().valid('general', 'important', 'policy', 'event', 'maintenance', 'update'),
      priority: Joi.string().valid('low', 'medium', 'high', 'urgent'),
      targetAudience: Joi.string().valid('all', 'employee', 'manager', 'admin', 'vendor'),
      attachments: Joi.array().items(
        Joi.object({
          name: Joi.string().required(),
          url: Joi.string().required(),
          type: Joi.string().required(),
        }),
      ),
      startDate: Joi.date(),
      endDate: Joi.date().greater(Joi.ref('startDate')),
      isActive: Joi.boolean(),
      isPinned: Joi.boolean(),
    })
    .min(1),
};

const deleteNotice = {
  params: Joi.object().keys({
    noticeId: Joi.string().custom(objectId),
  }),
};

const markNoticeAsRead = {
  params: Joi.object().keys({
    noticeId: Joi.string().custom(objectId),
  }),
};

module.exports = {
  createNotice,
  getNotices,
  getNotice,
  updateNotice,
  deleteNotice,
  markNoticeAsRead,
};
