const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createEvent = {
  body: Joi.object().keys({
    title: Joi.string().required().trim(),
    description: Joi.string().required().trim(),
    startDate: Joi.date().required(),
    endDate: Joi.date().required().min(Joi.ref('startDate')),
    location: Joi.string().trim(),
    type: Joi.string().valid('Meeting', 'Conference', 'Team Building', 'Workshop', 'Other').required(),
    attendees: Joi.array().items(Joi.string().custom(objectId)),
    isCompulsory: Joi.boolean(),
    affectsAttendance: Joi.boolean(),
    status: Joi.string().valid('Scheduled', 'In Progress', 'Completed', 'Cancelled'),
  }),
};

const getEvents = {
  query: Joi.object().keys({
    title: Joi.string(),
    type: Joi.string().valid('Meeting', 'Conference', 'Team Building', 'Workshop', 'Other'),
    startDate: Joi.date().iso(),
    endDate: Joi.date().iso(),
    status: Joi.string().valid('Scheduled', 'In Progress', 'Completed', 'Cancelled'),
    organizer: Joi.string().custom(objectId),
    isCompulsory: Joi.string().valid('true', 'false'),
    affectsAttendance: Joi.string().valid('true', 'false'),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getEvent = {
  params: Joi.object().keys({
    eventId: Joi.string().custom(objectId).required(),
  }),
};

const updateEvent = {
  params: Joi.object().keys({
    eventId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      title: Joi.string().trim(),
      description: Joi.string().trim(),
      startDate: Joi.date(),
      endDate: Joi.date().min(Joi.ref('startDate')),
      location: Joi.string().trim(),
      type: Joi.string().valid('Meeting', 'Conference', 'Team Building', 'Workshop', 'Other'),
      attendees: Joi.array().items(Joi.string().custom(objectId)),
      isCompulsory: Joi.boolean(),
      affectsAttendance: Joi.boolean(),
      status: Joi.string().valid('Scheduled', 'In Progress', 'Completed', 'Cancelled'),
    })
    .min(1),
};

const deleteEvent = {
  params: Joi.object().keys({
    eventId: Joi.string().custom(objectId).required(),
  }),
};

const getEventsInRange = {
  query: Joi.object().keys({
    startDate: Joi.date().required(),
    endDate: Joi.date().required().min(Joi.ref('startDate')),
  }),
};

const getUserEvents = {
  params: Joi.object().keys({
    userId: Joi.string().custom(objectId).required(),
  }),
  query: Joi.object().keys({
    startDate: Joi.date(),
    endDate: Joi.date().min(Joi.ref('startDate')),
    status: Joi.string().valid('Scheduled', 'In Progress', 'Completed', 'Cancelled'),
  }),
};

module.exports = {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
  getEventsInRange,
  getUserEvents,
};
