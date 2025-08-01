const httpStatus = require('http-status');
const catchAsync = require('../../../utils/catchAsync');
const { payoutService } = require('../../../services');
const pick = require('../../../utils/pick');

const createPayout = catchAsync(async (req, res) => {
  req.body.createdBy = req.user.id;
  const payout = await payoutService.createPayout(req.body);
  res.status(httpStatus.CREATED).json({ message: 'Payout created successfully', payout });
});

const getPayouts = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['user', 'status', 'month', 'paymentMode']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await payoutService.queryPayouts(filter, options);
  res.send(result);
});

const getPayout = catchAsync(async (req, res) => {
  const payout = await payoutService.getPayoutById(req.params.payoutId);
  if (!payout) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'Payout not found' });
  }
  res.send(payout);
});

const updatePayout = catchAsync(async (req, res) => {
  const payout = await payoutService.updatePayoutById(req.params.payoutId, req.body);
  res.send(payout);
});

const deletePayout = catchAsync(async (req, res) => {
  await payoutService.deletePayoutById(req.params.payoutId);
  res.status(httpStatus.NO_CONTENT).send();
});

const processPayoutStatus = catchAsync(async (req, res) => {
  const payout = await payoutService.updatePayoutStatus(req.params.payoutId, req.body.status);
  res.send(payout);
});

// Employee endpoints
const getMyPayouts = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['status', 'month']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await payoutService.getPayoutsByUser(req.user.id, filter, options);
  res.send(result);
});

const getMyPayout = catchAsync(async (req, res) => {
  const payout = await payoutService.getPayoutByIdForUser(req.params.payoutId, req.user.id);
  if (!payout) {
    return res.status(httpStatus.NOT_FOUND).send({ message: 'Payout not found' });
  }
  res.send(payout);
});

module.exports = {
  createPayout,
  getPayouts,
  getPayout,
  updatePayout,
  deletePayout,
  processPayoutStatus,
  getMyPayouts,
  getMyPayout,
};
