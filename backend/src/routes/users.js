const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { authenticate, authorize, authorizeOwnerOrAdmin } = require('../middleware/auth');
const { mongoIdParamValidator } = require('../middleware/validators');

router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management (admin-focused)
 */

/**
 * @swagger
 * /api/v1/users:
 *   get:
 *     summary: Get all users (admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *       403:
 *         description: Admin access required
 */
router.get('/', authorize('admin'), UserController.getAll);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   get:
 *     summary: Get user by ID (admin or self)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: User details
 */
router.get('/:id', mongoIdParamValidator, authorizeOwnerOrAdmin, UserController.getOne);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   patch:
 *     summary: Update user profile (admin or self)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.patch('/:id', mongoIdParamValidator, authorizeOwnerOrAdmin, UserController.update);

/**
 * @swagger
 * /api/v1/users/{id}/role:
 *   patch:
 *     summary: Update user role (admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role]
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *     responses:
 *       200:
 *         description: Role updated
 */
router.patch('/:id/role', mongoIdParamValidator, authorize('admin'), UserController.updateRole);

/**
 * @swagger
 * /api/v1/users/{id}:
 *   delete:
 *     summary: Deactivate a user (admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: User deactivated
 */
router.delete('/:id', mongoIdParamValidator, authorize('admin'), UserController.deactivate);

module.exports = router;
