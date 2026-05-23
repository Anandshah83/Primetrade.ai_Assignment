const User = require('../models/User');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { sendSuccess, sendError } = require('../utils/response');
const logger = require('../utils/logger');

const AuthController = {
  /**
   * POST /api/v1/auth/register
   */
  async register(req, res, next) {
    try {
      const { name, email, password } = req.body;

      // Check duplicate email
      const existing = await User.findOne({ email });
      if (existing) {
        return sendError(res, { message: 'Email already in use.', statusCode: 409 });
      }

      const user = await User.create({ name, email, password, role: 'user' });

      const tokenPayload = { id: user._id, email: user.email, role: user.role, name: user.name };
      const accessToken = generateAccessToken(tokenPayload);
      const refreshToken = generateRefreshToken({ id: user._id });

      logger.info(`New user registered: ${email}`);

      return sendSuccess(res, {
        message: 'Registration successful',
        data: { user, accessToken, refreshToken },
        statusCode: 201,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * POST /api/v1/auth/login
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // findByEmailWithPassword includes the password field (normally excluded)
      const user = await User.findByEmailWithPassword(email);
      if (!user) {
        return sendError(res, { message: 'Invalid email or password.', statusCode: 401 });
      }

      if (!user.isActive) {
        return sendError(res, { message: 'Account deactivated. Contact support.', statusCode: 403 });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return sendError(res, { message: 'Invalid email or password.', statusCode: 401 });
      }

      const tokenPayload = { id: user._id, email: user.email, role: user.role, name: user.name };
      const accessToken = generateAccessToken(tokenPayload);
      const refreshToken = generateRefreshToken({ id: user._id });

      logger.info(`User logged in: ${email}`);

      // toJSON() removes password automatically via schema transform
      return sendSuccess(res, {
        message: 'Login successful',
        data: { user, accessToken, refreshToken },
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * POST /api/v1/auth/refresh
   */
  async refresh(req, res, next) {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        return sendError(res, { message: 'Refresh token required.', statusCode: 400 });
      }

      const decoded = verifyRefreshToken(refreshToken);
      const user = await User.findById(decoded.id);
      if (!user || !user.isActive) {
        return sendError(res, { message: 'Invalid refresh token.', statusCode: 401 });
      }

      const tokenPayload = { id: user._id, email: user.email, role: user.role, name: user.name };
      const newAccessToken = generateAccessToken(tokenPayload);
      const newRefreshToken = generateRefreshToken({ id: user._id });

      return sendSuccess(res, {
        message: 'Token refreshed',
        data: { accessToken: newAccessToken, refreshToken: newRefreshToken },
      });
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return sendError(res, { message: 'Refresh token expired. Please log in again.', statusCode: 401 });
      }
      next(error);
    }
  },

  /**
   * GET /api/v1/auth/me
   */
  async me(req, res, next) {
    try {
      const user = await User.findById(req.user.id);
      if (!user) {
        return sendError(res, { message: 'User not found.', statusCode: 404 });
      }
      return sendSuccess(res, { data: { user } });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = AuthController;
