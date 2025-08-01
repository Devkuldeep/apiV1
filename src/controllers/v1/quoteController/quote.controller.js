const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { quoteService } = require('../../../services');
const pick = require('../../../utils/pick');

const createQuote = catchAsync(async (req, res) => {
  const quote = await quoteService.createQuote(req.body);
  res.status(httpStatus.CREATED).send(quote);
});

const getQuotes = catchAsync(async (req, res) => {
  // Create a base filter object
  const baseFilter = pick(req.query, ['author', 'isActive']);
  const filter = { ...baseFilter };

  // Handle text search fields with partial matching
  if (req.query.content) {
    filter.content = { $regex: req.query.content, $options: 'i' }; // Case-insensitive partial match
  }

  if (req.query.author) {
    filter.author = { $regex: req.query.author, $options: 'i' }; // Case-insensitive partial match
  }

  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await quoteService.queryQuotes(filter, options);
  res.send(result);
});

const getQuote = catchAsync(async (req, res) => {
  const quote = await quoteService.getQuoteById(req.params.quoteId);
  if (!quote) {
    res.status(httpStatus.NOT_FOUND).send({ message: 'Quote not found' });
    return;
  }
  res.send(quote);
});

const updateQuote = catchAsync(async (req, res) => {
  const quote = await quoteService.updateQuoteById(req.params.quoteId, req.body);
  res.send(quote);
});

const deleteQuote = catchAsync(async (req, res) => {
  await quoteService.deleteQuoteById(req.params.quoteId);
  res.status(httpStatus.NO_CONTENT).send();
});

const likeQuote = catchAsync(async (req, res) => {
  const quote = await quoteService.likeQuote(req.params.quoteId, req.user.id);
  res.send(quote);
});

const unlikeQuote = catchAsync(async (req, res) => {
  const quote = await quoteService.unlikeQuote(req.params.quoteId, req.user.id);
  res.send(quote);
});

const getRandomQuote = catchAsync(async (req, res) => {
  const quote = await quoteService.getRandomQuote();
  if (!quote) {
    res.status(httpStatus.NOT_FOUND).send({ message: 'No active quotes found' });
    return;
  }
  res.send(quote);
});

module.exports = {
  createQuote,
  getQuotes,
  getQuote,
  updateQuote,
  deleteQuote,
  likeQuote,
  unlikeQuote,
  getRandomQuote,
};
