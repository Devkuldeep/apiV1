const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { emailService } = require('../../../services');

/**
 * Handle contact form submission
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const submitContactForm = catchAsync(async (req, res) => {
  const { name, contact, email, purpose, business, message } = req.body;

  // Validate required fields
  if (!name || !contact || !email || !purpose || !message) {
    return res.status(httpStatus.BAD_REQUEST).json({
      message: 'Missing required fields. Please provide name, contact, email, purpose, and message.',
    });
  }

  try {
    // Send email to admin
    await emailService.sendContactInquiryToAdmin({
      name,
      contact,
      email,
      purpose,
      business: business || 'Not specified',
      message,
    });

    // Send confirmation email to user
    await emailService.sendContactConfirmationToUser({
      name,
      email,
      purpose,
    });

    res.status(httpStatus.OK).json({
      message: 'Thank you for contacting us! We have received your inquiry and will get back to you within 24-48 hours.',
      success: true,
    });
  } catch (error) {
    console.error('Error sending contact emails:', error);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).json({
      message: 'There was an error processing your request. Please try again later or contact us directly.',
      success: false,
    });
  }
});

module.exports = {
  submitContactForm,
};
