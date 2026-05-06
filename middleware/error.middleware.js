/**
 * Global Error Handler Middleware
 */

const { sendError } = require('../utils/response.util');
const { HTTP_STATUS } = require('../utils/constants.util');
const logger = require('../utils/logger.util');

/**
 * Global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
    logger.error('Error occurred:', err);

    // Default error
    let statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
    let message = err.message || 'Internal server error';

    // Handle specific error types
    if (err.name === 'ValidationError') {
        statusCode = HTTP_STATUS.BAD_REQUEST;
        message = 'Validation error';
    }

    if (err.name === 'UnauthorizedError') {
        statusCode = HTTP_STATUS.UNAUTHORIZED;
        message = 'Unauthorized access';
    }

    if (err.code === 'auth/user-not-found') {
        statusCode = HTTP_STATUS.NOT_FOUND;
        message = 'User not found';
    }

    if (err.code === 'auth/wrong-password') {
        statusCode = HTTP_STATUS.UNAUTHORIZED;
        message = 'Invalid credentials';
    }

    if (err.code === 'auth/email-already-exists') {
        statusCode = HTTP_STATUS.CONFLICT;
        message = 'Email already exists';
    }

    return sendError(res, message, statusCode, err.errors);
};

/**
 * 404 Not Found handler
 */
const notFoundHandler = (req, res) => {
    return sendError(res, 'Route not found', HTTP_STATUS.NOT_FOUND);
};

module.exports = {
    errorHandler,
    notFoundHandler
};
