const User = require('../models/User');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');

const UserController = {
  /**
   * GET /api/v1/users  (admin only)
   */
  async getAll(req, res, next) {
    try {
      const { page = 1, limit = 20, role } = req.query;
      const skip = (page - 1) * limit;

      const filter = {};
      if (role) filter.role = role;

      const [users, total] = await Promise.all([
        User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
        User.countDocuments(filter),
      ]);

      return sendPaginated(res, { data: users, total, page: parseInt(page), limit: parseInt(limit), message: 'Users retrieved' });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/v1/users/:id  (admin or self)
   */
  async getOne(req, res, next) {
    try {
      const user = await User.findById(req.params.id);
      if (!user) return sendError(res, { message: 'User not found.', statusCode: 404 });
      return sendSuccess(res, { data: { user } });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PATCH /api/v1/users/:id  (admin or self)
   */
  async update(req, res, next) {
    try {
      const { name, email } = req.body;
      const user = await User.findByIdAndUpdate(
        req.params.id,
        { ...(name && { name }), ...(email && { email }) },
        { new: true, runValidators: true }
      );
      if (!user) return sendError(res, { message: 'User not found.', statusCode: 404 });
      return sendSuccess(res, { message: 'Profile updated', data: { user } });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PATCH /api/v1/users/:id/role  (admin only)
   */
  async updateRole(req, res, next) {
    try {
      const { role } = req.body;
      if (!['user', 'admin'].includes(role)) {
        return sendError(res, { message: 'Invalid role. Must be user or admin.', statusCode: 422 });
      }
      const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
      if (!user) return sendError(res, { message: 'User not found.', statusCode: 404 });
      return sendSuccess(res, { message: 'Role updated', data: { user } });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/v1/users/:id  (admin only — soft delete)
   */
  async deactivate(req, res, next) {
    try {
      const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
      if (!user) return sendError(res, { message: 'User not found.', statusCode: 404 });
      return sendSuccess(res, { message: 'User deactivated successfully' });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = UserController;
