const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Custom error helper with an explicit HTTP status code.
 */
const createHttpError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

/**
 * Verify Bearer JWT token from Authorization header and attach req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(createHttpError('Not authorized: missing Bearer token', 401));
    }

    const token = authHeader.split(' ')[1];
    if (!process.env.JWT_SECRET) {
      return next(createHttpError('Server configuration error: JWT_SECRET is not set', 500));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return next(createHttpError('Not authorized: user no longer exists', 401));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Restrict route access to users whose role is included in allowedRoles.
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(createHttpError('Not authorized', 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        createHttpError(
          `Forbidden: role '${req.user.role}' cannot access this resource`,
          403
        )
      );
    }

    next();
  };
};

module.exports = { protect, authorize, createHttpError };

