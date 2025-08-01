const Joi = require('joi');

const submitContactForm = {
  body: Joi.object().keys({
    name: Joi.string().required().trim().min(2).max(100),
    contact: Joi.string().required().trim().min(10).max(20),
    email: Joi.string().required().email(),
    purpose: Joi.string().required().trim().min(5).max(200),
    business: Joi.string().optional().trim().max(100),
    message: Joi.string().required().trim().min(10).max(1000),
  }),
};

module.exports = {
  submitContactForm,
};
