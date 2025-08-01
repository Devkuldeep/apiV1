const httpStatus = require('http-status');
const { Payout, Payroll, User } = require('../../../models');
const ApiError = require('../../../utils/ApiError');

/**
 * Create a payout record
 * @param {Object} payoutBody
 * @returns {Promise<Payout>}
 */
const createPayout = async (payoutBody) => {
  // Verify payroll exists
  const payroll = await Payroll.findById(payoutBody.payroll);
  if (!payroll) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Payroll not found');
  }

  // Verify user exists
  const user = await User.findById(payoutBody.user);
  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User not found');
  }

  // Check if payout for this payroll already exists
  const existingPayout = await Payout.findOne({ payroll: payoutBody.payroll });
  if (existingPayout) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Payout already exists for this payroll');
  }

  // Set month from payroll if not provided
  if (!payoutBody.month) {
    const payrollMonth = payroll.payPeriod.month.toString().padStart(2, '0');
    payoutBody.month = `${payroll.payPeriod.year}-${payrollMonth}`;
  }

  // Set amount paid from payroll net salary if not provided
  if (!payoutBody.amountPaid) {
    payoutBody.amountPaid = payroll.netSalary;
  }

  // Create the payout record
  const payout = await Payout.create(payoutBody);

  // Update payroll status if it's paid
  if (payoutBody.status === 'paid') {
    payroll.status = 'Paid';
    payroll.paymentDate = payoutBody.paidAt || new Date();
    payroll.paymentReference = payoutBody.transactionRef;
    await payroll.save();
  }

  return payout;
};

/**
 * Query for payouts
 * @param {Object} filter - Filter criteria
 * @param {Object} options - Query options
 * @returns {Promise<QueryResult>}
 */
const queryPayouts = async (filter, options) => {
  const payouts = await Payout.paginate(filter, options);
  return payouts;
};

/**
 * Get payout by id
 * @param {ObjectId} id
 * @returns {Promise<Payout>}
 */
const getPayoutById = async (id) => {
  return Payout.findById(id).populate('payroll user createdBy');
};

/**
 * Update payout by id
 * @param {ObjectId} payoutId
 * @param {Object} updateBody
 * @returns {Promise<Payout>}
 */
const updatePayoutById = async (payoutId, updateBody) => {
  const payout = await getPayoutById(payoutId);
  if (!payout) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payout not found');
  }

  // Don't allow status updates through this method
  if (updateBody.status) {
    delete updateBody.status;
  }

  Object.assign(payout, updateBody);
  await payout.save();
  return payout;
};

/**
 * Delete payout by id
 * @param {ObjectId} payoutId
 * @returns {Promise<Payout>}
 */
const deletePayoutById = async (payoutId) => {
  const payout = await getPayoutById(payoutId);
  if (!payout) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payout not found');
  }

  // Only allow deletion of pending payouts
  if (payout.status !== 'pending') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Only pending payouts can be deleted');
  }

  await payout.remove();
  return payout;
};

/**
 * Update payout status
 * @param {ObjectId} payoutId
 * @param {string} status
 * @returns {Promise<Payout>}
 */
const updatePayoutStatus = async (payoutId, status) => {
  const payout = await getPayoutById(payoutId);
  if (!payout) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Payout not found');
  }

  // Validate status transition
  const validTransitions = {
    pending: ['processing', 'paid', 'failed'],
    processing: ['paid', 'failed'],
    paid: [],
    failed: ['pending'],
  };

  if (!validTransitions[payout.status].includes(status)) {
    throw new ApiError(httpStatus.BAD_REQUEST, `Cannot transition from ${payout.status} to ${status}`);
  }

  // Update payout status
  payout.status = status;

  // Handle paid status
  if (status === 'paid') {
    payout.paidAt = new Date();

    // Update related payroll
    const payroll = await Payroll.findById(payout.payroll);
    if (payroll) {
      payroll.status = 'Paid';
      payroll.paymentDate = payout.paidAt;
      payroll.paymentReference = payout.transactionRef;
      await payroll.save();
    }
  }

  await payout.save();
  return payout;
};

/**
 * Get payouts for a user
 * @param {ObjectId} userId
 * @param {Object} filter
 * @param {Object} options
 * @returns {Promise<QueryResult>}
 */
const getPayoutsByUser = async (userId, filter = {}, options = {}) => {
  const filters = { user: userId, ...filter };
  return Payout.paginate(filters, options);
};

/**
 * Get a specific payout for a user
 * @param {ObjectId} payoutId
 * @param {ObjectId} userId
 * @returns {Promise<Payout>}
 */
const getPayoutByIdForUser = async (payoutId, userId) => {
  return Payout.findOne({
    _id: payoutId,
    user: userId,
  }).populate('payroll');
};

module.exports = {
  createPayout,
  queryPayouts,
  getPayoutById,
  updatePayoutById,
  deletePayoutById,
  updatePayoutStatus,
  getPayoutsByUser,
  getPayoutByIdForUser,
};
