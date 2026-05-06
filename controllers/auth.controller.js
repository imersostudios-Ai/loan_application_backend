/**
 * Authentication Controller
 */

const authService = require('../services/auth.service');
const { sendSuccess, sendError } = require('../utils/response.util');
const { HTTP_STATUS, SUCCESS_MESSAGES, ERROR_MESSAGES } = require('../utils/constants.util');
const logger = require('../utils/logger.util');

/**
 * @swagger
 * /api/auth/signup:
 *   post:
 *     summary: Create a new user account
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               displayName:
 *                 type: string
 *     responses:
 *       201:
 *         description: Account created successfully
 *       400:
 *         description: Validation error
 */
const signUp = async (req, res, next) => {
    try {
        const { email, password, displayName } = req.body;

        const user = await authService.createUser(email, password, displayName);

        return sendSuccess(res, user, SUCCESS_MESSAGES.SIGNUP_SUCCESS, HTTP_STATUS.CREATED);
    } catch (error) {
        logger.error('Sign up error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/auth/signin:
 *   post:
 *     summary: Sign in to the system
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
const signIn = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const result = await authService.signInUser(email, password);

        return sendSuccess(res, result, SUCCESS_MESSAGES.LOGIN_SUCCESS);
    } catch (error) {
        logger.error('Sign in error:', error);

        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
            return sendError(res, ERROR_MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED);
        }

        next(error);
    }
};

module.exports = {
    signUp,
    signIn
};
