const httpStatus = require('http-status');
const { Quote } = require('../../../models');
const ApiError = require('../../../utils/ApiError');

/**
 * Create a quote
 * @param {Object} quoteBody
 * @returns {Promise<Quote>}
 */
const createQuote = async (quoteBody) => {
  return Quote.create(quoteBody);
};

/**
 * Query for quotes
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryQuotes = async (filter, options) => {
  return Quote.paginate(filter, options);
};

/**
 * Get quote by id
 * @param {ObjectId} id
 * @returns {Promise<Quote>}
 */
const getQuoteById = async (id) => {
  return Quote.findById(id);
};

/**
 * Update quote by id
 * @param {ObjectId} quoteId
 * @param {Object} updateBody
 * @returns {Promise<Quote>}
 */
const updateQuoteById = async (quoteId, updateBody) => {
  const quote = await getQuoteById(quoteId);
  if (!quote) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Quote not found');
  }
  Object.assign(quote, updateBody);
  await quote.save();
  return quote;
};

/**
 * Delete quote by id
 * @param {ObjectId} quoteId
 * @returns {Promise<Quote>}
 */
const deleteQuoteById = async (quoteId) => {
  const quote = await getQuoteById(quoteId);
  if (!quote) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Quote not found');
  }
  await Quote.deleteOne({ _id: quoteId });
  return quote;
};

/**
 * Like a quote
 * @param {ObjectId} quoteId
 * @param {ObjectId} userId
 * @returns {Promise<Quote>}
 */
const likeQuote = async (quoteId, userId) => {
  const quote = await getQuoteById(quoteId);
  if (!quote) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Quote not found');
  }

  // Check if user already liked the quote
  if (quote.likedBy.includes(userId)) {
    return quote;
  }

  // Add user to likedBy array
  quote.likedBy.push(userId);
  await quote.save();
  return quote;
};

/**
 * Unlike a quote
 * @param {ObjectId} quoteId
 * @param {ObjectId} userId
 * @returns {Promise<Quote>}
 */
const unlikeQuote = async (quoteId, userId) => {
  const quote = await getQuoteById(quoteId);
  if (!quote) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Quote not found');
  }

  // Remove user from likedBy array
  quote.likedBy = quote.likedBy.filter((id) => id.toString() !== userId.toString());
  await quote.save();
  return quote;
};

/**
 * Get random active quote
 * @returns {Promise<Quote>}
 */
const getRandomQuote = async () => {
  const count = await Quote.countDocuments({ isActive: true });
  const random = Math.floor(Math.random() * count);
  return Quote.findOne({ isActive: true }).skip(random);
};

module.exports = {
  createQuote,
  queryQuotes,
  getQuoteById,
  updateQuoteById,
  deleteQuoteById,
  likeQuote,
  unlikeQuote,
  getRandomQuote,
};
