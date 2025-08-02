const httpStatus = require('http-status');
const tokenService = require('./token.service');
const userService = require('../userServices/user.service');
const attendanceService = require('../../../services/v1/attendanceServices/attendance.service');
const { Token } = require('../../../models/index');
const ApiError = require('../../../utils/ApiError');
const { tokenTypes } = require('../../../config/tokens');

/**
 * Login with phone number and password
 * @param {string} phoneNumber
 * @param {string} password
 * @returns {Promise<User>}
 */
const loginUserWithPhoneAndPassword = async (phoneNumber, password, location) => {
  const user = await userService.getUserByPhone(phoneNumber);

  if (!user) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'User not found');
  }
  if (user.role === 'manager' || user.role === 'vendor') {
    throw new ApiError(httpStatus.FORBIDDEN, 'You are not allowed to login. Please contact admin.');
  }
  if (!user || !(await user.isPasswordMatch(password))) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Incorrect phone number or password');
  }
  if (user.isBlocked) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Your account has been blocked. Please contact support.');
  }
  if (!user.isActivated) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Your account is not activated. Please verify your account.');
  }
  if (!user.isEmailVerified) {
    throw new ApiError(httpStatus.FORBIDDEN, 'Please verify your email address before logging in.');
  }

  // If the user is employee, the creation attendance
  if (user.role === 'employee') {
    const existingAttendance = await attendanceService.getAttendanceByUserIdAndDate(user.id, Date.now());

    if (existingAttendance) {
      console.log('existingAttendance: ', existingAttendance);
      return user;
    }
    const attendance = await attendanceService.createAttendance({
      userId: user.id,
      date: Date.now(),
      checkIn: Date.now(),
      location: location,
      status: 'Present',
    });
    if (!attendance) {
      throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to create attendance');
    }
  }
  return user;
};

/**
 * Logout
 * @param {string} refreshToken
 * @returns {Promise}
 */
const logout = async (refreshToken, user) => {
  const refreshTokenDoc = await Token.findOne({ token: refreshToken, type: tokenTypes.REFRESH, blacklisted: false });
  if (!refreshTokenDoc) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Refresh Token Not found');
  }

  if (user.role === 'employee') {
    const existingAttendance = await attendanceService.getAttendanceByUserIdAndDate(user.id, Date.now());
    if (existingAttendance) {
      const attendance = await attendanceService.updateAttendanceById(existingAttendance.id, {
        checkOut: Date.now(),
      });
      if (!attendance) {
        throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Failed to update attendance');
      }
    }
  }

  await Token.deleteOne({ _id: refreshTokenDoc._id });
};

/**
 * Refresh auth tokens
 * @param {string} refreshToken
 * @returns {Promise<Object>}
 */
const refreshAuth = async (refreshToken) => {
  try {
    const refreshTokenDoc = await tokenService.verifyToken(refreshToken, tokenTypes.REFRESH);
    const user = await userService.getUserById(refreshTokenDoc.user);
    if (!user) {
      throw new Error();
    }
    // await refreshTokenDoc.remove();
    return tokenService.generateAuthTokens(user);
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, `Please authenticate ${error.message}`);
  }
};

/**
 * Reset password using token
 * @param {string} token - Reset password token
 * @param {string} newPassword - New password
 * @returns {Promise}
 */
const resetPasswordWithToken = async (token, newPassword) => {
  try {
    const resetPasswordTokenDoc = await tokenService.verifyToken(token, tokenTypes.RESET_PASSWORD);
    const user = await userService.getUserById(resetPasswordTokenDoc.user);
    if (!user) {
      throw new Error('User not found');
    }
    await userService.updateUserById(user.id, { password: newPassword });
    await Token.deleteMany({ user: user.id, type: tokenTypes.RESET_PASSWORD });
    return user;
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, `Password reset failed: ${error.message}`);
  }
};

/**
 * Reset password by admin
 * @param {string} userId - User ID
 * @param {string} newPassword - New password
 * @returns {Promise}
 */
const resetPassword = async (userId, newPassword) => {
  try {
    const user = await userService.getUserById(userId);
    if (!user) {
      throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }
    await userService.updateUserById(userId, { password: newPassword });
    await Token.deleteMany({ user: userId, type: tokenTypes.RESET_PASSWORD });
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, `Password reset failed ${error.message}`);
  }
};

/**
 * Verify email
 * @param {string} verifyEmailToken
 * @returns {Promise}
 */
const verifyEmail = async (verifyEmailToken) => {
  try {
    const verifyEmailTokenDoc = await tokenService.verifyToken(verifyEmailToken, tokenTypes.VERIFY_EMAIL);
    const user = await userService.getUserById(verifyEmailTokenDoc.user);
    if (!user) {
      throw new Error();
    }
    await Token.deleteMany({ user: user.id, type: tokenTypes.VERIFY_EMAIL });
    await userService.updateUserById(user.id, { isEmailVerified: true });
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, `Email verification failed ${error.message}`);
  }
};

module.exports = {
  loginUserWithPhoneAndPassword,
  logout,
  refreshAuth,
  resetPassword,
  resetPasswordWithToken,
  verifyEmail,
};
