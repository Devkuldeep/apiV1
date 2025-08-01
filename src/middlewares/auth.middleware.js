const jwt = require('jsonwebtoken');
const User = require('../models/user/user.model');
const config = require('../config/config');
const { authLogService } = require('../services');
/**
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */

// To check token and user is valid or not
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Unauthorized access' });
    }
    const token = authHeader.substring(7);

    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Unauthorized: user not found' });
    }

    if (user.isBlocked) {
      // Log blocked user attempt
      await authLogService.createAuthLog({
        userId: user.id,
        action: 'ACCESS_ATTEMPT',
        status: 'BLOCKED',
        ip: req.ip,
        device: req.headers['user-agent'] || 'unknown',
      });
      return res.status(401).json({ success: false, message: 'User is blocked' });
    }

    req.user = user;
    next();
  } catch (error) {
    // We can't log this to authLog since we don't have a valid user ID
    return res.status(401).json({ success: false, message: error.message });
  }
};

const authorize = (roles = []) => {
  const allowedRoles = typeof roles === 'string' ? [roles] : roles; // Create a new variable

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: No user found',
      });
    }

    if (!req.user.role) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Access not allowed',
      });
    }

    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Role '${req.user.role}' does not have access`,
      });
    }

    next();
  };
};

module.exports = { authenticate, authorize };
