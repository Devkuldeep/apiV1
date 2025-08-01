const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createTask = {
  body: Joi.object().keys({
    title: Joi.string().required().trim(),
    description: Joi.string().required().trim(),
    assigneeId: Joi.array().items(Joi.string().custom(objectId)).required(),
    priority: Joi.string().valid('High', 'Medium', 'Low').required(),
    type: Joi.string().valid('Task', 'Meeting', 'Improvement', 'Other').required(),
    status: Joi.string().valid('Pending', 'In Progress', 'Completed'),
    deadline: Joi.date().required(),
  }),
};

const getTasks = {
  query: Joi.object().keys({
    title: Joi.string(),
    description: Joi.string(),
    status: Joi.string().valid('Pending', 'In Progress', 'Completed'),
    priority: Joi.string().valid('High', 'Medium', 'Low'),
    type: Joi.string().valid('Task', 'Meeting', 'Improvement', 'Other'),
    assigneeId: Joi.string().custom(objectId),
    deadline: Joi.date(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getTask = {
  params: Joi.object().keys({
    taskId: Joi.string().custom(objectId).required(),
  }),
};

const updateTask = {
  params: Joi.object().keys({
    taskId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      title: Joi.string().trim(),
      description: Joi.string().trim(),
      assigneeId: Joi.array().items(Joi.string().custom(objectId)),
      priority: Joi.string().valid('High', 'Medium', 'Low'),
      type: Joi.string().valid('Task', 'Meeting', 'Improvement', 'Other'),
      status: Joi.string().valid('Pending', 'In Progress', 'Completed'),
      deadline: Joi.date(),
    })
    .min(1),
};

const deleteTask = {
  params: Joi.object().keys({
    taskId: Joi.string().custom(objectId).required(),
  }),
};

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
};
