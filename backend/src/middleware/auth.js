const { verifyAccessToken } = require('../utils/jwt');
const { sendError } = require('../utils/response');
const logger = require('../utils/logger');

/**
 * Authenticate JWT token
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return sendError(res, {
      message: 'Access denied. No token provided.',
      statusCode: 401,
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(res, { message: 'Token expired. Please log in again.', statusCode: 401 });
    }
    if (error.name === 'JsonWebTokenError') {
      return sendError(res, { message: 'Invalid token.', statusCode: 401 });
    }
    logger.error('JWT verification error:', error);
    return sendError(res, { message: 'Authentication failed.', statusCode: 401 });
  }
};

/**
 * Authorize by role(s)
 * Usage: authorize('admin') or authorize('admin', 'moderator')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, { message: 'Not authenticated.', statusCode: 401 });
    }
    if (!roles.includes(req.user.role)) {
      return sendError(res, {
        message: `Access denied. Requires role: ${roles.join(' or ')}.`,
        statusCode: 403,
      });
    }
    next();
  };
};

/**
 * Allow only self or admin
 */
const authorizeOwnerOrAdmin = (req, res, next) => {
  const targetId = req.params.userId || req.params.id;
  if (req.user.role === 'admin' || req.user.id === targetId) {
    return next();
  }
  return sendError(res, { message: 'Access denied.', statusCode: 403 });
};

module.exports = { authenticate, authorize, authorizeOwnerOrAdmin };
