const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { taskValidation } = require('../../../validations');
const { taskController } = require('../../../controllers');

const router = express.Router();

// Root routes
router.route('/').post(authenticate, validate(taskValidation.createTask), taskController.createTask).get(authenticate, validate(taskValidation.getTasks), taskController.getTasks);

// User-specific task routes
router.route('/my-tasks').get(authenticate, taskController.getUserTasks);
router.route('/created-by-me').get(authenticate, taskController.getTasksCreatedByUser);

// Task ID routes (must come last to avoid conflicts)
router
  .route('/:taskId')
  .get(authenticate, validate(taskValidation.getTask), taskController.getTask)
  .patch(authenticate, validate(taskValidation.updateTask), taskController.updateTask)
  .delete(authenticate, authorize(['admin', 'manager']), validate(taskValidation.deleteTask), taskController.deleteTask);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Task management and retrieval
 */

/**
 * @swagger
 * /tasks:
 *   post:
 *     summary: Create a task
 *     description: Only authenticated users can create tasks.
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *               - assigneeId
 *               - priority
 *               - type
 *               - deadline
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               assigneeId:
 *                 type: array
 *                 items:
 *                   type: string
 *               priority:
 *                 type: string
 *                 enum: [High, Medium, Low]
 *               type:
 *                 type: string
 *                 enum: [Task, Meeting, Improvement, Other]
 *               status:
 *                 type: string
 *                 enum: [Pending, In Progress, Completed]
 *               deadline:
 *                 type: string
 *                 format: date
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 */
