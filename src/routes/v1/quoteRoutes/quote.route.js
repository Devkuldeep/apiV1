const express = require('express');
const { authenticate, authorize } = require('../../../middlewares/auth.middleware');
const validate = require('../../../middlewares/validate');
const { quoteValidation } = require('../../../validations');
const { quoteController } = require('../../../controllers');

const router = express.Router();

// Public routes
router.route('/random').get(quoteController.getRandomQuote);

// Protected routes
router
  .route('/')
  .post(authenticate, authorize(['admin', 'manager']), validate(quoteValidation.createQuote), quoteController.createQuote)
  .get(authenticate, validate(quoteValidation.getQuotes), quoteController.getQuotes);

router
  .route('/:quoteId')
  .get(authenticate, validate(quoteValidation.getQuote), quoteController.getQuote)
  .patch(authenticate, authorize(['admin', 'manager']), validate(quoteValidation.updateQuote), quoteController.updateQuote)
  .delete(authenticate, authorize(['admin']), validate(quoteValidation.deleteQuote), quoteController.deleteQuote);

router.route('/:quoteId/like').post(authenticate, validate(quoteValidation.likeQuote), quoteController.likeQuote);
router.route('/:quoteId/unlike').post(authenticate, validate(quoteValidation.unlikeQuote), quoteController.unlikeQuote);

module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Quotes
 *   description: Quote management and retrieval
 */

/**
 * @swagger
 * /quotes:
 *   post:
 *     summary: Create a quote
 *     description: Only admins and managers can create quotes.
 *     tags: [Quotes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *               - author
 *               - date
 *             properties:
 *               content:
 *                 type: string
 *               author:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               isActive:
 *                 type: boolean
 *     responses:
 *       "201":
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quote'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *
 *   get:
 *     summary: Get all quotes
 *     description: Retrieve all quotes.
 *     tags: [Quotes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: content
 *         schema:
 *           type: string
 *         description: Quote content (partial match, case-insensitive)
 *       - in: query
 *         name: author
 *         schema:
 *           type: string
 *         description: Quote author (partial match, case-insensitive)
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Quote active status
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *         description: sort by query in the form of field:desc/asc (ex. date:desc)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         default: 10
 *         description: Maximum number of quotes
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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 results:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Quote'
 *                 page:
 *                   type: integer
 *                   example: 1
 *                 limit:
 *                   type: integer
 *                   example: 10
 *                 totalPages:
 *                   type: integer
 *                   example: 1
 *                 totalResults:
 *                   type: integer
 *                   example: 1
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 */

/**
 * @swagger
 * /quotes/random:
 *   get:
 *     summary: Get a random quote
 *     description: Retrieve a random active quote.
 *     tags: [Quotes]
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quote'
 *       "404":
 *         description: No active quotes found
 */

/**
 * @swagger
 * /quotes/{id}:
 *   get:
 *     summary: Get a quote
 *     description: Retrieve a quote by id.
 *     tags: [Quotes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Quote id
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quote'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   patch:
 *     summary: Update a quote
 *     description: Only admins and managers can update quotes.
 *     tags: [Quotes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Quote id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               content:
 *                 type: string
 *               author:
 *                 type: string
 *               date:
 *                 type: string
 *                 format: date
 *               isActive:
 *                 type: boolean
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quote'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 *
 *   delete:
 *     summary: Delete a quote
 *     description: Only admins can delete quotes.
 *     tags: [Quotes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Quote id
 *     responses:
 *       "204":
 *         description: No content
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "403":
 *         $ref: '#/components/responses/Forbidden'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */

/**
 * @swagger
 * /quotes/{id}/like:
 *   post:
 *     summary: Like a quote
 *     description: Users can like quotes.
 *     tags: [Quotes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Quote id
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quote'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */

/**
 * @swagger
 * /quotes/{id}/unlike:
 *   post:
 *     summary: Unlike a quote
 *     description: Users can unlike quotes they previously liked.
 *     tags: [Quotes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Quote id
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quote'
 *       "401":
 *         $ref: '#/components/responses/Unauthorized'
 *       "404":
 *         $ref: '#/components/responses/NotFound'
 */
