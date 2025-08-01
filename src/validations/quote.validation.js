const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createQuote = {
  body: Joi.object().keys({
    content: Joi.string().required().trim(),
    author: Joi.string().required().trim(),
    date: Joi.date(),
    isActive: Joi.boolean(),
  }),
};

const getQuotes = {
  query: Joi.object().keys({
    content: Joi.string(),
    author: Joi.string(),
    isActive: Joi.boolean(),
    sortBy: Joi.string(),
    limit: Joi.number().integer(),
    page: Joi.number().integer(),
  }),
};

const getQuote = {
  params: Joi.object().keys({
    quoteId: Joi.string().custom(objectId).required(),
  }),
};

const updateQuote = {
  params: Joi.object().keys({
    quoteId: Joi.string().custom(objectId).required(),
  }),
  body: Joi.object()
    .keys({
      content: Joi.string().trim(),
      author: Joi.string().trim(),
      date: Joi.date(),
      isActive: Joi.boolean(),
    })
    .min(1),
};

const deleteQuote = {
  params: Joi.object().keys({
    quoteId: Joi.string().custom(objectId).required(),
  }),
};

const likeQuote = {
  params: Joi.object().keys({
    quoteId: Joi.string().custom(objectId).required(),
  }),
};

const unlikeQuote = {
  params: Joi.object().keys({
    quoteId: Joi.string().custom(objectId).required(),
  }),
};

module.exports = {
  createQuote,
  getQuotes,
  getQuote,
  updateQuote,
  deleteQuote,
  likeQuote,
  unlikeQuote,
};
