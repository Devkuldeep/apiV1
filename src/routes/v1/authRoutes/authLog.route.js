const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { authLogValidation } = require('../../../validations');
const { authLogController } = require('../../../controllers');

const router = express.Router();

router.route('/').get(authenticate, authorize(['admin']), validate(authLogValidation.getAuthLogs), authLogController.getAuthLogs);

router
  .route('/:authLogId')
  .get(authenticate, authorize(['admin']), validate(authLogValidation.getAuthLog), authLogController.getAuthLog)
  .delete(authenticate, authorize(['admin']), validate(authLogValidation.deleteAuthLog), authLogController.deleteAuthLog);

router.route('/user/me').get(authenticate, authLogController.getUserAuthLogs);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: AuthLogs
 *   description: Authentication logs management and retrieval
 */

/**
 * @swagger
 * /auth-logs:
 *   get:
 *     summary: Get all auth logs
 *     description: Only admins can retrieve all auth logs.
 *     tags: [AuthLogs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         schema:
 *           type: string
 *         description: User id
 *       - in: query
 *         name: action
 *         schema:
 *           type: string
 *         description: Auth action (LOGIN, LOGOUT, etc.)
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Auth status (SUCCESS, FAILED, etc.)
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: End date
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *         description: sort by query in the form of field:desc/asc (ex. timestamp:desc)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         default: 10
 *         description: Maximum number of auth logs
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *     responses:
 *       "200":
 *         description: OK
 *       "401":
 *         description: Unauthorized
 *       "403":
 *         description: Forbidden
 */
