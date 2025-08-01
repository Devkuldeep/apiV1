const httpStatus = require('http-status');
const jwt = require('jsonwebtoken');
const catchAsync = require('../../../utils/catchAsync');
const { authService, userService, tokenService, emailService, otpService, authLogService } = require('../../../services');
const ApiError = require('../../../utils/ApiError');
const config = require('../../../config/config');
const { tokenTypes } = require('../../../config/tokens');
const setAccessTokenCookie = require('../../../utils/cookieUtil');

const register = catchAsync(async (req, res) => {
  try {
    const otp = await otpService.createOtp();
    await otpService.sendOTPSMS(req.body.phoneNumber, otp);
    await otpService.storeTempUserDetails(req.body, otp);
    res.status(httpStatus.NO_CONTENT).send({
      message: 'OTP send successfully',
    });
  } catch (err) {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, `Failed to send OTP. User registration aborted.${err.message}`);
  }
});

const login = catchAsync(async (req, res) => {
  const { phoneNumber, password, location } = req.body;
  try {
    const user = await authService.loginUserWithPhoneAndPassword(phoneNumber, password, location);
    const tokens = await tokenService.generateAuthTokens(user);
    setAccessTokenCookie(res, tokens.access.token, tokens.access.expires);

    // Log successful login
    await authLogService.createAuthLog({
      userId: user.id,
      action: 'LOGIN',
      status: 'SUCCESS',
      ip: req.body.ip,
      device: req.headers['user-agent'] || 'unknown',
    });

    res.send({ user, tokens });
  } catch (error) {
    // Log failed login attempt if we can identify the user
    if (error.statusCode === httpStatus.UNAUTHORIZED && phoneNumber) {
      const user = await userService.getUserByPhone(phoneNumber);
      if (user) {
        await authLogService.createAuthLog({
          userId: user.id,
          action: 'LOGIN',
          status: 'FAILED',
          ip: req.body.ip,
          device: req.headers['user-agent'] || 'unknown',
        });
      }
    }
    throw error;
  }
});

const logout = catchAsync(async (req, res) => {
  await authService.logout(req.body.refreshToken, req.user);

  // Log logout
  await authLogService.createAuthLog({
    userId: req.user.id,
    action: 'LOGOUT',
    status: 'SUCCESS',
    ip: req.body.ip,
    device: req.headers['user-agent'] || 'unknown',
  });

  res.status(httpStatus.NO_CONTENT).send();
});

const refreshTokens = catchAsync(async (req, res) => {
  const tokens = await authService.refreshAuth(req.body.refreshToken);
  res.send({ ...tokens });
});

const forgotPassword = catchAsync(async (req, res) => {
  // try {
  // Check if email or phone number is provided
  if (!req.body.email && !req.body.phoneNumber) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email or phone number is required');
  }

  let user;
  let resetPasswordToken;

  // If email is provided, use it
  if (req.body.email) {
    resetPasswordToken = await tokenService.generateResetPasswordToken(req.body.email);
    await emailService.sendResetPasswordEmail(req.body.email, resetPasswordToken);
  }
  // If phone number is provided, use it (you can implement SMS sending here)
  else if (req.body.phoneNumber) {
    user = await userService.getUserByPhone(req.body.phoneNumber);
    if (!user) {
      throw new ApiError(httpStatus.NOT_FOUND, 'No users found with this phone number');
    }
    resetPasswordToken = await tokenService.generateResetPasswordToken(user.email);
    await emailService.sendResetPasswordEmail(user.email, resetPasswordToken);
  }

  res.status(httpStatus.OK).send({
    status: true,
    message: 'Password reset instructions sent successfully',
  });
  // } catch (error) {
  //   throw new ApiError(error.statusCode || httpStatus.INTERNAL_SERVER_ERROR, error.message);
  // }
});

const resetPassword = catchAsync(async (req, res) => {
  const userId = req.params.userId;
  await authService.resetPassword(userId, req.body.password);
  res.status(httpStatus.OK).send({
    status: true,
    message: 'Password reset successfully',
  });
});

const resetPasswordWithToken = catchAsync(async (req, res) => {
  const { password } = req.body;
  const token = req.query.token;

  if (!token || !password) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Token and password are required');
  }

  const user = await authService.resetPasswordWithToken(token, password);

  // Log the password reset
  await authLogService.createAuthLog({
    userId: user.id,
    action: 'PASSWORD_RESET',
    status: 'SUCCESS',
    ip: req.body.ip || req.ip,
    device: req.headers['user-agent'] || 'unknown',
  });

  res.status(httpStatus.OK).send({
    status: true,
    message: 'Password reset successfully',
  });
});

const sendVerificationEmail = catchAsync(async (req, res) => {
  const verifyEmailToken = await tokenService.generateVerifyEmailToken(req.user);
  await emailService.sendVerificationEmail(req.user.email, verifyEmailToken);
  res.status(httpStatus.NO_CONTENT).send();
});

const verifyEmail = catchAsync(async (req, res) => {
  await authService.verifyEmail(req.params.token);
  res.status(httpStatus.OK).send({
    status: true,
    message: 'Email verified successfully',
  });
});

const verifyToken = catchAsync(async (req, res) => {
  const { token, type } = req.query;

  if (!token) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Token is required');
  }

  // Determine which token type to verify
  let tokenType;
  switch (type) {
    case 'access':
      tokenType = tokenTypes.ACCESS;
      break;
    case 'refresh':
      tokenType = tokenTypes.REFRESH;
      break;
    case 'reset':
      tokenType = tokenTypes.RESET_PASSWORD;
      break;
    case 'verify':
      tokenType = tokenTypes.VERIFY_EMAIL;
      break;
    default:
      // If no type is specified, try to verify the token without specifying a type
      try {
        // Verify token without specifying type
        const decoded = jwt.verify(token, config.jwt.secret);
        return res.status(httpStatus.OK).send({
          status: true,
          message: 'Token verified successfully',
          tokenInfo: {
            type: decoded.type,
            expires: new Date(decoded.exp * 1000),
            userId: decoded.id,
          },
        });
      } catch (error) {
        throw new ApiError(httpStatus.UNAUTHORIZED, `Invalid token: ${error.message}`);
      }
  }

  try {
    // Verify token with specified type
    const tokenDoc = await tokenService.verifyToken(token, tokenType);

    res.status(httpStatus.OK).send({
      status: true,
      message: 'Token verified successfully',
      tokenInfo: {
        type: tokenType,
        expires: tokenDoc.expires,
        userId: tokenDoc.user,
      },
    });
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, `Token verification failed: ${error.message}`);
  }
});

const verifyOtp = catchAsync(async (req, res) => {
  const tempUserDetails = await otpService.retrieveTempUserDetails(req.body.phoneNumber);

  if (!tempUserDetails) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'No pending registration found for this phone number.');
  }

  // Parse the retrieved string to a JSON object
  const parsedTempUserDetails = JSON.parse(tempUserDetails);

  // Destructure to exclude `otp` from `parsedTempUserDetails`
  const { otp, ...userDetailsWithoutOtp } = parsedTempUserDetails;

  try {
    // Verify the OTP
    const isOtpValid = await otpService.verifyOtp(req.body.otp, otp);

    if (!isOtpValid) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid OTP');
    }

    // Create the user without the OTP
    const user = await userService.createUser(userDetailsWithoutOtp);

    // Generate tokens for the user
    const tokens = await tokenService.generateAuthTokens(user);

    // Send the response
    res.status(httpStatus.CREATED).send({
      message: 'User registered successfully. OTP verified successfully.',
      user: {
        id: user.id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
      tokens,
    });
    await otpService.clearTempUserDetails(req.body.phoneNumber);
  } catch (error) {
    throw new ApiError(httpStatus.BAD_REQUEST, `Invalid OTP: ${error.message}`);
  }
});

const validator = catchAsync(async (req, res) => {
  const userPerson = await req.user;
  res.status(httpStatus.OK).send({ user: userPerson });
});

module.exports = {
  register,
  login,
  logout,
  refreshTokens,
  forgotPassword,
  resetPassword,
  resetPasswordWithToken,
  sendVerificationEmail,
  verifyEmail,
  verifyOtp,
  validator,
  verifyToken,
};
