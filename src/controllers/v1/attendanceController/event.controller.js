const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { eventServices } = require('../../../services/index');
const pick = require('../../../utils/pick');

const createEvent = catchAsync(async (req, res) => {
  const event = await eventServices.createEvent(req.body, req.user.id);
  res.status(httpStatus.CREATED).send(event);
});

const getEvents = catchAsync(async (req, res) => {
  // Extract basic filter parameters
  const baseFilter = pick(req.query, ['title', 'type', 'status', 'organizer']);
  const filter = { ...baseFilter };

  // Handle boolean parameters with proper conversion
  if (req.query.isCompulsory !== undefined) {
    filter.isCompulsory = req.query.isCompulsory === 'true';
  }

  if (req.query.affectsAttendance !== undefined) {
    filter.affectsAttendance = req.query.affectsAttendance === 'true';
  }

  // Handle date range parameters
  if (req.query.startDate || req.query.endDate) {
    // Events that overlap with the specified date range
    if (req.query.startDate) {
      // Events that end on or after the specified start date
      filter.endDate = { $gte: new Date(req.query.startDate) };
    }

    if (req.query.endDate) {
      // Events that start on or before the specified end date
      filter.startDate = { $lte: new Date(req.query.endDate) };
    }
  }

  // Extract pagination and sorting options
  const options = pick(req.query, ['sortBy', 'limit', 'page']);

  console.log('Event filter:', filter);
  console.log('Event options:', options);

  const result = await eventServices.queryEvents(filter, options);
  res.send(result);
});

const getEvent = catchAsync(async (req, res) => {
  const event = await eventServices.getEventById(req.params.eventId);
  res.send(event);
});

const updateEvent = catchAsync(async (req, res) => {
  const event = await eventServices.updateEventById(req.params.eventId, req.body, req.user.id);
  res.send(event);
});

const deleteEvent = catchAsync(async (req, res) => {
  await eventServices.deleteEventById(req.params.eventId, req.user.id);
  res.status(httpStatus.NO_CONTENT).send();
});

const getEventsInRange = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;

  try {
    // Validate and parse dates
    const parsedStartDate = new Date(startDate);
    const parsedEndDate = new Date(endDate);

    // Check if dates are valid
    if (isNaN(parsedStartDate.getTime()) || isNaN(parsedEndDate.getTime())) {
      return res.status(httpStatus.BAD_REQUEST).send({
        code: httpStatus.BAD_REQUEST,
        message: 'Invalid date format. Please use ISO format (YYYY-MM-DD).',
      });
    }

    const events = await eventServices.getEventsInRange(parsedStartDate, parsedEndDate);
    res.send(events);
  } catch (error) {
    console.error('Error in getEventsInRange:', error);
    res.status(httpStatus.BAD_REQUEST).send({
      code: httpStatus.BAD_REQUEST,
      message: 'Error processing date range. Please check your input.',
    });
  }
});

const getUserEvents = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const baseFilter = pick(req.query, ['status']);
  const filter = { ...baseFilter };

  // Handle date range parameters
  if (req.query.startDate || req.query.endDate) {
    try {
      if (req.query.startDate) {
        const parsedStartDate = new Date(req.query.startDate);
        if (!isNaN(parsedStartDate.getTime())) {
          filter.endDate = { $gte: parsedStartDate };
        }
      }

      if (req.query.endDate) {
        const parsedEndDate = new Date(req.query.endDate);
        if (!isNaN(parsedEndDate.getTime())) {
          filter.startDate = { $lte: parsedEndDate };
        }
      }
    } catch (error) {
      console.error('Error processing date parameters in getUserEvents:', error);
    }
  }

  console.log('User events filter:', filter);

  const events = await eventServices.getUserEvents(userId, filter);
  res.send(events);
});

module.exports = {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
  getEventsInRange,
  getUserEvents,
};
