const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
const config = require('../../../config/config');
const logger = require('../../../config/logger');

const transport = nodemailer.createTransport(config.email.smtp);
/* istanbul ignore next */
if (config.env !== 'test') {
  transport
    .verify()
    .then(() => logger.info('Connected to email server'))
    .catch(() => logger.warn('Unable to connect to email server. Make sure you have configured the SMTP options in .env'));
}

/**
 * Read an email template and replace placeholders
 * @param {string} templateName - Name of the template file (without extension)
 * @param {Object} replacements - Object with key-value pairs for replacements
 * @returns {Promise<string>} - HTML content with replacements
 */
const getEmailTemplate = async (templateName, replacements) => {
  const templatePath = path.join(__dirname, '../../../templates/emails', `${templateName}.html`);

  try {
    let template = fs.readFileSync(templatePath, 'utf8');

    // Replace all placeholders in the template
    if (replacements) {
      Object.keys(replacements).forEach((key) => {
        const regex = new RegExp(`{{${key}}}`, 'g');
        template = template.replace(regex, replacements[key]);
      });
    }

    return template;
  } catch (error) {
    logger.error(`Error reading email template: ${error.message}`);
    throw error;
  }
};

/**
 * Send an email
 * @param {string} to
 * @param {string} subject
 * @param {string} text
 * @param {string} html
 * @returns {Promise}
 */
const sendEmail = async (to, subject, text, html) => {
  const msg = {
    from: config.email.from,
    to,
    subject,
    text,
    html: html || undefined,
  };
  await transport.sendMail(msg);
};

/**
 * Send reset password email
 * @param {string} to
 * @param {string} token
 * @returns {Promise}
 */
const sendResetPasswordEmail = async (to, token) => {
  const subject = 'Reset Your Password';
  // Frontend URL for password reset
  const resetPasswordUrl = `${config.frontend_url}/reset-password?token=${token}`;

  // Plain text version as fallback
  const text = `Dear user,\nTo reset your password, click on this link: ${resetPasswordUrl}\nIf you did not request any password resets, then ignore this email.`;

  // HTML version using template
  const html = await getEmailTemplate('reset-password', {
    resetLink: resetPasswordUrl,
    expiryTime: config.jwt.resetPasswordExpirationMinutes,
  });

  await sendEmail(to, subject, text, html);
};

/**
 * Send verification email
 * @param {string} to
 * @param {string} token
 * @returns {Promise}
 */
const sendVerificationEmail = async (to, token) => {
  const subject = 'Verify Your Email';
  // API endpoint for email verification
  const verificationEmailUrl = `${config.base_url}/v1/auth/verify-email/${token}`;

  // Plain text version as fallback
  const text = `Dear user,\nTo verify your email, click on this link: ${verificationEmailUrl}\nIf you did not create an account, then ignore this email.`;

  // HTML version using template
  const html = await getEmailTemplate('verification', {
    verificationLink: verificationEmailUrl,
    expiryTime: config.jwt.verifyEmailExpirationMinutes,
  });

  await sendEmail(to, subject, text, html);
};

/**
 * Send welcome email
 * @param {string} to
 * @param {string} name
 * @returns {Promise}
 */
const sendWelcomeEmail = async (to, name) => {
  const subject = 'Welcome to cruiserverse';
  const loginUrl = `${config.frontend_url}/login`;

  // Plain text version as fallback
  const text = `Hello ${name},\n\nWelcome to cruiserverse! We're excited to have you on board.\n\nLog in to your account at: ${loginUrl}\n\nBest regards,\nThe cruiserverse Team`;

  // HTML version using template
  const html = await getEmailTemplate('welcome', {
    name: name,
    loginLink: loginUrl,
  });

  await sendEmail(to, subject, text, html);
};

/**
 * Send contact inquiry to admin
 * @param {Object} contactData - Contact form data
 * @returns {Promise}
 */
const sendContactInquiryToAdmin = async (contactData) => {
  const { name, contact, email, purpose, business, message } = contactData;
  const subject = `New Contact Inquiry from ${name}`;

  // Admin email from config
  const adminEmail = config.email.adminEmail || config.email.from;

  // Plain text version as fallback
  const text = `
New Contact Inquiry Received

Name: ${name}
Contact: ${contact}
Email: ${email}
Purpose: ${purpose}
Business: ${business}

Message:
${message}

Please respond to this inquiry at your earliest convenience.
  `;

  // HTML version using template
  const html = await getEmailTemplate('contact-admin', {
    name,
    contact,
    email,
    purpose,
    business,
    message,
    timestamp: new Date().toLocaleString(),
  });

  await sendEmail(adminEmail, subject, text, html);
};

/**
 * Send contact confirmation to user
 * @param {Object} contactData - Contact form data
 * @returns {Promise}
 */
const sendContactConfirmationToUser = async (contactData) => {
  const { name, email, purpose } = contactData;
  const subject = 'Contact Inquiry Received - cruiserverse';

  // Plain text version as fallback
  const text = `
Dear ${name},

Thank you for contacting cruiserverse. We have received your inquiry regarding "${purpose}" and will get back to you within 24-48 hours.

Our team will review your message and respond to you at this email address.

Best regards,
The cruiserverse Team
  `;

  // HTML version using template
  const html = await getEmailTemplate('contact-confirmation', {
    name,
    purpose,
  });

  await sendEmail(email, subject, text, html);
};

module.exports = {
  transport,
  sendEmail,
  sendResetPasswordEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
  sendContactInquiryToAdmin,
  sendContactConfirmationToUser,
  getEmailTemplate,
};
