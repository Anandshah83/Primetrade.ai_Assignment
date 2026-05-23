const { body, param, query, validationResult } = require('express-validator');
const { sendError } = require('../utils/response');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return sendError(res, {
      message: 'Validation failed',
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
      statusCode: 422,
    });
  }
  next();
};

const registerValidators = [
  body('name').trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters').escape(),
  body('email').trim().notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email address').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and a number'),
  validate,
];

const loginValidators = [
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];

const createTaskValidators = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 100 }).withMessage('Title must be 3–100 characters').escape(),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description max 500 characters').escape(),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('due_date').optional().isISO8601().withMessage('Invalid date format (use YYYY-MM-DD)').toDate(),
  validate,
];

const updateTaskValidators = [
  body('title').optional().trim().isLength({ min: 3, max: 100 }).withMessage('Title must be 3–100 characters').escape(),
  body('description').optional().trim().isLength({ max: 500 }).escape(),
  body('status').optional().isIn(['pending', 'in_progress', 'completed']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('due_date').optional().isISO8601().withMessage('Invalid date format').toDate(),
  validate,
];

// MongoDB ObjectId = 24-char hex string
const mongoIdParamValidator = [
  param('id').matches(/^[a-fA-F0-9]{24}$/).withMessage('Invalid ID format'),
  validate,
];

const paginationValidators = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1–100').toInt(),
  query('status').optional().isIn(['pending', 'in_progress', 'completed']),
  query('priority').optional().isIn(['low', 'medium', 'high']),
  validate,
];

module.exports = {
  registerValidators,
  loginValidators,
  createTaskValidators,
  updateTaskValidators,
  mongoIdParamValidator,
  paginationValidators,
};
