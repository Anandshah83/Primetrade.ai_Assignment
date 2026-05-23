const Task = require('../models/Task');
const { sendSuccess, sendError, sendPaginated } = require('../utils/response');
const logger = require('../utils/logger');

const TaskController = {
  /**
   * GET /api/v1/tasks
   * Admin sees all tasks; regular user sees only their own
   */
  async getAll(req, res, next) {
    try {
      const { page = 1, limit = 15, status, priority, search } = req.query;
      const skip = (page - 1) * limit;

      // Build query filter
      const filter = {};
      if (req.user.role !== 'admin') filter.user = req.user.id;
      if (status)   filter.status   = status;
      if (priority) filter.priority = priority;
      if (search)   filter.$text    = { $search: search };

      const [tasks, total] = await Promise.all([
        Task.find(filter)
          .populate('user', 'name email')
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        Task.countDocuments(filter),
      ]);

      // Normalize for frontend compatibility
      const normalizedTasks = tasks.map(t => ({
        ...t,
        id: t._id,
        user_id: t.user?._id,
        owner_name: t.user?.name,
        owner_email: t.user?.email,
        due_date: t.dueDate,
      }));

      return sendPaginated(res, {
        data: normalizedTasks,
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        message: 'Tasks retrieved',
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/v1/tasks/stats
   */
  async getStats(req, res, next) {
    try {
      const matchStage = req.user.role === 'admin'
        ? {}
        : { user: require('mongoose').Types.ObjectId.createFromHexString(req.user.id) };

      const stats = await Task.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: null,
            total:       { $sum: 1 },
            pending:     { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            in_progress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
            completed:   { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          },
        },
        { $project: { _id: 0 } },
      ]);

      const result = stats[0] || { total: 0, pending: 0, in_progress: 0, completed: 0 };
      return sendSuccess(res, { data: { stats: result } });
    } catch (error) {
      next(error);
    }
  },

  /**
   * GET /api/v1/tasks/:id
   */
  async getOne(req, res, next) {
    try {
      const task = await Task.findById(req.params.id).populate('user', 'name email');
      if (!task) {
        return sendError(res, { message: 'Task not found.', statusCode: 404 });
      }

      // Non-admins can only see their own tasks
      if (req.user.role !== 'admin' && task.user._id.toString() !== req.user.id) {
        return sendError(res, { message: 'Access denied.', statusCode: 403 });
      }

      return sendSuccess(res, { data: { task } });
    } catch (error) {
      next(error);
    }
  },

  /**
   * POST /api/v1/tasks
   */
  async create(req, res, next) {
    try {
      const { title, description, status, priority, due_date } = req.body;

      const task = await Task.create({
        title,
        description,
        status,
        priority,
        dueDate: due_date || null,
        user: req.user.id,
      });

      logger.info(`Task created: ${task._id} by user ${req.user.id}`);
      return sendSuccess(res, { message: 'Task created', data: { task }, statusCode: 201 });
    } catch (error) {
      next(error);
    }
  },

  /**
   * PATCH /api/v1/tasks/:id
   */
  async update(req, res, next) {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) {
        return sendError(res, { message: 'Task not found.', statusCode: 404 });
      }

      if (req.user.role !== 'admin' && task.user.toString() !== req.user.id) {
        return sendError(res, { message: 'Access denied.', statusCode: 403 });
      }

      const { title, description, status, priority, due_date } = req.body;
      if (title)       task.title       = title;
      if (description !== undefined) task.description = description;
      if (status)      task.status      = status;
      if (priority)    task.priority    = priority;
      if (due_date !== undefined) task.dueDate = due_date || null;

      await task.save();

      logger.info(`Task updated: ${task._id} by user ${req.user.id}`);
      return sendSuccess(res, { message: 'Task updated', data: { task } });
    } catch (error) {
      next(error);
    }
  },

  /**
   * DELETE /api/v1/tasks/:id
   */
  async delete(req, res, next) {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) {
        return sendError(res, { message: 'Task not found.', statusCode: 404 });
      }

      if (req.user.role !== 'admin' && task.user.toString() !== req.user.id) {
        return sendError(res, { message: 'Access denied.', statusCode: 403 });
      }

      await task.deleteOne();

      logger.info(`Task deleted: ${task._id} by user ${req.user.id}`);
      return sendSuccess(res, { message: 'Task deleted successfully' });
    } catch (error) {
      next(error);
    }
  },
};

module.exports = TaskController;
