const express = require('express');
const validate = require('../../../middlewares/validate');
const { contactValidation } = require('../../../validations');
const { contactController } = require('../../../controllers');

const router = express.Router();

// Contact form submission route - no authentication required
router.route('/submit').post(validate(contactValidation.submitContactForm), contactController.submitContactForm);

module.exports = router;
