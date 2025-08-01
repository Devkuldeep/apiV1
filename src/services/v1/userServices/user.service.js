const httpStatus = require('http-status');
const { User } = require('../../../models');
const ApiError = require('../../../utils/ApiError');
const tokenService = require('../authServices/token.service');
const emailService = require('../authServices/email.service');

/**
 * Create a user
 * @param {Object} userBody
 * @returns {Promise<User>}
 */
const createUser = async (userBody) => {
  if (await User.isEmailTaken(userBody.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }
  if (await User.isPhoneNumberTaken(userBody.phoneNumber)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Phone number already taken');
  }
  if (userBody.role) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Role cannot be set');
  }
  const user = await User.create(userBody);

  // Send email verification
  try {
    const emailVerificationToken = await tokenService.generateVerifyEmailToken(user);
    await emailService.sendVerificationEmail(user.email, emailVerificationToken);
  } catch (error) {
    // Log the error but don't fail the user creation
    console.error('Failed to send verification email:', error);
  }

  return user;
};

/**
 * Query for users
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @returns {Promise<void>}
 */
const queryUsers = async (filter, options) => {
  // return the users in descending order of their creation date
  options.sortBy = 'createdAt:desc';
  return User.paginate(filter, options);
};

/**
 * Get user by id
 * @param {ObjectId} id
 * @returns {Promise<User>}
 */
const getUserById = async (id) => {
  return User.findById(id).populate('addresses');
};

/**
 * Get user by email
 * @param {string} email
 * @returns {Promise<User>}
 */
const getUserByEmail = async (email) => {
  return User.findOne({ email });
};

/**
 * Get user by phone number
 * @param {string} phoneNumber
 * @returns {Promise<User>}
 */
const getUserByPhone = async (phoneNumber) => {
  return User.findOne({ phoneNumber });
};

/**
 * Update user by id
 * @param {ObjectId} userId
 * @param {Object} updateBody
 * @returns {Promise<User>}
 */
const updateUserById = async (userId, updateBody) => {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  if (updateBody.email && (await User.isEmailTaken(updateBody.email, userId))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }
  if (updateBody.phoneNumber && (await User.isPhoneNumberTaken(updateBody.phoneNumber, userId))) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Phone number already taken');
  }
  Object.assign(user, updateBody);
  await user.save();
  return user;
};

/**
 * Delete user by id
 * @param {ObjectId} userId
 * @returns {Promise<User>}
 */
const deleteUserById = async (userId) => {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  await User.deleteOne({ _id: userId });
  return user;
};

const updateUserRole = async (userId, role) => {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  user.role = role;
  await user.save();
  return user;
};

/**
 * Activate user account
 * @param {ObjectId} userId
 * @returns {Promise<User>}
 */
const activateUser = async (userId) => {
  const user = await getUserById(userId);
  console.log(user);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  user.isActivated = true;
  await user.save();
  return user;
};

/**
 * Activate user account
 * @param {ObjectId} userId
 * @returns {Promise<User>}
 */
const deactivateUser = async (userId) => {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  user.isActivated = false;
  await user.save();
  return user;
};

const verifyEmail = async (userId) => {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  user.isEmailVerified = true;
  await user.save();
  return user;
};

/**
 * Block/unblock user
 * @param {ObjectId} userId
 * @param {boolean} blockStatus
 * @returns {Promise<User>}
 */
const updateBlockStatus = async (userId, blockStatus) => {
  const user = await getUserById(userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  user.isBlocked = blockStatus;
  await user.save();
  return user;
};

// get user by status (active, inactive, blocked)
const getUserByStatus = async (status) => {
  if (!status) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Status not provided');
  }

  if (status !== 'active' && status !== 'inactive' && status !== 'blocked') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid status');
  }

  if (status === 'active') {
    return User.find({ isActivated: true }).populate('addresses'); // populate address
  }

  if (status === 'inactive') {
    return User.find({ isActivated: false }).populate('addresses'); // populate address
  }

  if (status === 'blocked') {
    return User.find({ isBlocked: true }).populate('addresses'); // populate address
  }

  return null;
};

// get user by role

module.exports = {
  createUser,
  queryUsers,
  getUserById,
  getUserByEmail,
  getUserByPhone,
  updateUserById,
  deleteUserById,
  activateUser,
  updateBlockStatus,
  deactivateUser,
  updateUserRole,
  getUserByStatus,
  verifyEmail,
};
