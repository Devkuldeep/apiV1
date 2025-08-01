const httpStatus = require('http-status');
const { Event, Notification } = require('../../../models');
const ApiError = require('../../../utils/ApiError');

/**
 * Create an event
 * @param {Object} eventBody
 * @param {ObjectId} userId
 * @returns {Promise<Event>}
 */
const createEvent = async (eventBody, userId) => {
  const event = await Event.create({
    ...eventBody,
    organizer: userId,
  });

  // If there are attendees, create notifications for them
  if (event.attendees && event.attendees.length > 0) {
    const notifications = event.attendees.map((attendeeId) => ({
      title: `New Event: ${event.title}`,
      message: `You have been invited to ${event.title} on ${new Date(event.startDate).toLocaleDateString()}`,
      type: 'info',
      recipients: [attendeeId],
      sender: userId,
      isActionRequired: true,
      actionUrl: `/events/${event._id}`,
      relatedTo: {
        model: 'Announcement',
        id: event._id,
      },
    }));

    await Notification.insertMany(notifications);
  }

  return event;
};

/**
 * Query for events
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryEvents = async (filter, options) => {
  // Process text search fields
  const processedFilter = { ...filter };

  // Handle text search for title (case-insensitive partial match)
  if (processedFilter.title) {
    processedFilter.title = { $regex: processedFilter.title, $options: 'i' };
  }

  // Set up population options
  options.populateOptions = [
    {
      path: 'organizer',
      select: 'fullName email phoneNumber username role isActivated',
    },
    {
      path: 'attendees',
      select: 'fullName email phoneNumber username role isActivated',
    },
  ];

  console.log('Processed event filter:', processedFilter);

  const events = await Event.paginate(processedFilter, options);
  return events;
};

/**
 * Get event by id
 * @param {ObjectId} id
 * @returns {Promise<Event>}
 */
const getEventById = async (id) => {
  const event = await Event.findById(id).populate('organizer', 'fullName email').populate('attendees', 'fullName email');
  if (!event) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Event not found');
  }
  return event;
};

/**
 * Get events in a date range
 * @param {Date} startDate
 * @param {Date} endDate
 * @returns {Promise<Array<Event>>}
 */
const getEventsInRange = async (startDate, endDate) => {
  const events = await Event.find({
    $or: [
      // Events that start within the range
      { startDate: { $gte: startDate, $lte: endDate } },
      // Events that end within the range
      { endDate: { $gte: startDate, $lte: endDate } },
      // Events that span the entire range
      { startDate: { $lte: startDate }, endDate: { $gte: endDate } },
    ],
  }).populate('organizer', 'fullName email');

  return events;
};

/**
 * Get events for a specific user
 * @param {ObjectId} userId
 * @param {Object} filter
 * @returns {Promise<Array<Event>>}
 */
const getUserEvents = async (userId, filter = {}) => {
  const query = {
    $or: [{ organizer: userId }, { attendees: userId }],
  };

  // Add status filter if provided
  if (filter.status) {
    query.status = filter.status;
  }

  // Add date range filters if provided
  // These are already in the correct format from the controller
  if (filter.startDate) {
    query.startDate = filter.startDate;
  }
  if (filter.endDate) {
    query.endDate = filter.endDate;
  }

  console.log('User events query:', query);

  const events = await Event.find(query).populate('organizer', 'fullName email').populate('attendees', 'fullName email').sort({ startDate: 1 });

  return events;
};

/**
 * Update event by id
 * @param {ObjectId} eventId
 * @param {Object} updateBody
 * @param {ObjectId} userId - The user making the update
 * @returns {Promise<Event>}
 */
const updateEventById = async (eventId, updateBody, userId) => {
  const event = await getEventById(eventId);

  // Check if user is the organizer or an admin (implement your own logic)
  if (event.organizer._id.toString() !== userId.toString()) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Only the event organizer can update this event');
  }

  // Check for new attendees to notify
  const newAttendees = [];
  if (updateBody.attendees) {
    const currentAttendees = event.attendees.map((a) => a.toString());
    newAttendees.push(...updateBody.attendees.filter((a) => !currentAttendees.includes(a)));
  }

  Object.assign(event, updateBody);
  await event.save();

  // Notify new attendees
  if (newAttendees.length > 0) {
    const notifications = newAttendees.map((attendeeId) => ({
      title: `New Event Invitation: ${event.title}`,
      message: `You have been invited to ${event.title} on ${new Date(event.startDate).toLocaleDateString()}`,
      type: 'info',
      recipients: [attendeeId],
      sender: userId,
      isActionRequired: true,
      actionUrl: `/events/${event._id}`,
      relatedTo: {
        model: 'Event',
        id: event._id,
      },
    }));

    await Notification.insertMany(notifications);
  }

  return event;
};

/**
 * Delete event by id
 * @param {ObjectId} eventId
 * @param {ObjectId} userId - The user making the deletion
 * @returns {Promise<Event>}
 */
const deleteEventById = async (eventId, userId) => {
  const event = await getEventById(eventId);
  console.log(event.organizer._id.toString(), userId.toString());

  // Check if user is the organizer or an admin (implement your own logic)
  if (event.organizer._id.toString() !== userId.toString()) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Only the event organizer can delete this event');
  }

  // Notify attendees about cancellation
  if (event.attendees && event.attendees.length > 0) {
    const notifications = event.attendees.map((attendeeId) => ({
      title: `Event Cancelled: ${event.title}`,
      message: `The event "${event.title}" scheduled for ${new Date(event.startDate).toLocaleDateString()} has been cancelled.`,
      type: 'warning',
      recipients: [attendeeId],
      sender: userId,
      relatedTo: {
        model: 'Event',
        id: event._id,
      },
    }));

    await Notification.insertMany(notifications);
  }

  await Event.deleteOne({ _id: eventId });
  return event;
};

module.exports = {
  createEvent,
  queryEvents,
  getEventById,
  getEventsInRange,
  getUserEvents,
  updateEventById,
  deleteEventById,
};
