const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { eventValidation } = require('../../../validations');
const { eventController } = require('../../../controllers');

const router = express.Router();

// Root routes
router
  .route('/')
  .post(authenticate, authorize(['admin', 'manager']), validate(eventValidation.createEvent), eventController.createEvent)
  .get(authenticate, validate(eventValidation.getEvents), eventController.getEvents);

// Range route (must come before /:eventId to avoid conflicts)
router.route('/range').get(authenticate, validate(eventValidation.getEventsInRange), eventController.getEventsInRange);

// User events route
router.route('/user/:userId').get(authenticate, validate(eventValidation.getUserEvents), eventController.getUserEvents);

// Event ID routes (must come last to avoid conflicts)
router
  .route('/:eventId')
  .get(authenticate, validate(eventValidation.getEvent), eventController.getEvent)
  .patch(authenticate, validate(eventValidation.updateEvent), eventController.updateEvent)
  .delete(authenticate, authorize(['admin', 'manager']), validate(eventValidation.deleteEvent), eventController.deleteEvent);

module.exports = router;
