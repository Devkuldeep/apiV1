const Joi = require('joi');
const { password } = require('./custom.validation');

const register = {
  body: Joi.object().keys({
    fullName: Joi.string().required(),
    email: Joi.string().required().email(),
    password: Joi.string().required().custom(password),
    phoneNumber: Joi.string()
      .required()
      .pattern(/^[0-9]{10}$/),
    role: Joi.string().valid('user', 'admin', 'manager', 'vendor', 'employee'),
  }),
};

const login = {
  body: Joi.object().keys({
    phoneNumber: Joi.string().required(),
    password: Joi.string().required(),
    location: Joi.object().keys({
      latt: Joi.number().required(),
      long: Joi.number().required(),
    }),
    ip: Joi.string().required(),
  }),
};

const logout = {
  body: Joi.object().keys({
    refreshToken: Joi.string().required(),
    ip: Joi.string().required(),
  }),
};

const refreshTokens = {
  body: Joi.object().keys({
    refreshToken: Joi.string().required(),
  }),
};

const forgotPassword = {
  body: Joi.object().keys({
    email: Joi.string().email().optional(),
    phoneNumber: Joi.string()
      .optional()
      .pattern(/^[0-9]{10}$/),
  }),
};

const resetPassword = {
  body: Joi.object().keys({
    password: Joi.string().required().custom(password),
  }),
};

const resetPasswordWithToken = {
  body: Joi.object().keys({
    password: Joi.string().required().custom(password),
    ip: Joi.string().optional(),
  }),
  query: Joi.object().keys({
    token: Joi.string().required(),
  }),
};

const verifyEmail = {
  params: Joi.object().keys({
    token: Joi.string().required(),
  }),
};

const verifyToken = {
  query: Joi.object().keys({
    token: Joi.string().required(),
    type: Joi.string().valid('access', 'refresh', 'reset', 'verify').optional(),
  }),
};

const verifyOtp = {
  body: Joi.object().keys({
    otp: Joi.string().required(),
    phoneNumber: Joi.string()
      .required()
      .pattern(/^[0-9]{10}$/),
  }),
};

const hospitalOtp = {
  body: Joi.object().keys({
    otp: Joi.string().required(),
    phoneNumber: Joi.string()
      .required()
      .pattern(/^[0-9]{10}$/),
    posContact: Joi.string()
      .required()
      .pattern(/^[0-9]{10}$/),
  }),
};
const operatorOtp = {
  body: Joi.object().keys({
    otp: Joi.string().required(),
    phoneNumber: Joi.string()
      .required()
      .pattern(/^[0-9]{10}$/),
    alternateContact: Joi.string()
      .required()
      .pattern(/^[0-9]{10}$/),
  }),
};
const patientOtp = {
  body: Joi.object().keys({
    otp: Joi.string().required(),
    phoneNumber: Joi.string()
      .required()
      .pattern(/^[0-9]{10}$/),
    alternateContact: Joi.string()
      .required()
      .pattern(/^[0-9]{10}$/),
  }),
};

module.exports = {
  register,
  login,
  logout,
  refreshTokens,
  forgotPassword,
  resetPassword,
  resetPasswordWithToken,
  verifyEmail,
  verifyOtp,
  hospitalOtp,
  operatorOtp,
  patientOtp,
  verifyToken,
};
