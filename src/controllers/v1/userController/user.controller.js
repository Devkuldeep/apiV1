const httpStatus = require('http-status');
const pick = require('../../../utils/pick');
const ApiError = require('../../../utils/ApiError');
const catchAsync = require('../../../utils/catchAsync');
const { userService, tokenService, emailService } = require('../../../services');

const createUser = catchAsync(async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(httpStatus.CREATED).send(user);
});

const getUsers = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['fullName', 'role']);
  const options = pick(req.query, ['sortBy', 'limit', 'page']);
  const result = await userService.queryUsers(filter, options);
  res.send(result);
});

const getUser = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.params.userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }
  res.send(user);
});

const updateUser = catchAsync(async (req, res) => {
  const user = await userService.updateUserById(req.params.userId, req.body);
  res.send(user);
});

const updateUserRole = catchAsync(async (req, res) => {
  const user = await userService.updateUserRole(req.params.userId, req.body.role);
  res.send(user);
});

const deleteUser = catchAsync(async (req, res) => {
  await userService.deleteUserById(req.params.userId);
  res.status(httpStatus.NO_CONTENT).send();
});

const blockUser = catchAsync(async (req, res) => {
  const user = await userService.updateBlockStatus(req.params.userId, true);
  res.send(user);
});

const unblockUser = catchAsync(async (req, res) => {
  const user = await userService.updateBlockStatus(req.params.userId, false);
  res.send(user);
});

const activateUser = catchAsync(async (req, res) => {
  const user = await userService.activateUser(req.params.userId);
  res.send(user);
});

const verifyEmail = catchAsync(async (req, res) => {
  const user = await userService.verifyEmail(req.params.userId);
  res.send(user);
});

const deactivateUser = catchAsync(async (req, res) => {
  const user = await userService.deactivateUser(req.params.userId);
  res.send(user);
});

const getUserByStatus = catchAsync(async (req, res) => {
  const status = req.params.status;
  const users = await userService.getUserByStatus(status);
  res.json({ mesage: `found users with status : ${status}`, data: users });
});

const resendVerificationEmail = catchAsync(async (req, res) => {
  const { email } = req.body;
  const user = await userService.getUserByEmail(email);

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found with this email');
  }

  if (user.isEmailVerified) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already verified');
  }

  const verifyEmailToken = await tokenService.generateVerifyEmailToken(user);
  await emailService.sendVerificationEmail(user.email, verifyEmailToken);

  res.status(httpStatus.OK).send({
    status: true,
    message: 'Verification email sent successfully',
  });
});

module.exports = {
  createUser,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  blockUser,
  unblockUser,
  activateUser,
  deactivateUser,
  updateUserRole,
  getUserByStatus,
  resendVerificationEmail,
  verifyEmail,
};
