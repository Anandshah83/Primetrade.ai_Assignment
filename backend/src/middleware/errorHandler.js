const logger = require('../utils/logger');
const { sendError } = require('../utils/response');

/**
 * Global error handler — must be last middleware
 */
const errorHandler = (err, req, res, next) => {
  logger.error('Unhandled error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
  });

  // ── Mongoose / MongoDB specific errors ────────────────────

  // Duplicate key (e.g. unique email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return sendError(res, {
      message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists.`,
      statusCode: 409,
    });
  }

  // Validation errors (Mongoose schema validation)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => ({
      field: e.path,
      message: e.message,
    }));
    return sendError(res, { message: 'Validation failed', errors: messages, statusCode: 422 });
  }

  // Invalid ObjectId (e.g. /tasks/not-a-valid-id)
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return sendError(res, { message: 'Invalid ID format.', statusCode: 400 });
  }

  // ── JWT errors ─────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, { message: 'Invalid token.', statusCode: 401 });
  }
  if (err.name === 'TokenExpiredError') {
    return sendError(res, { message: 'Token expired. Please log in again.', statusCode: 401 });
  }

  // ── Custom app errors ──────────────────────────────────────
  if (err.statusCode) {
    return sendError(res, { message: err.message, statusCode: err.statusCode });
  }

  // ── Default 500 ────────────────────────────────────────────
  return sendError(res, {
    message: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
    statusCode: 500,
  });
};

/**
 * 404 handler
 */
const notFound = (req, res) => {
  return sendError(res, {
    message: `Route ${req.method} ${req.originalUrl} not found`,
    statusCode: 404,
  });
};

module.exports = { errorHandler, notFound };
