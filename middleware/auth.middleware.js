/**
 * Authentication Middleware
 */

const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/response.util');
const { HTTP_STATUS, ERROR_MESSAGES } = require('../utils/constants.util');
const logger = require('../utils/logger.util');

/**
 * Verify JWT token
 */
const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return sendError(res, ERROR_MESSAGES.UNAUTHORIZED, HTTP_STATUS.UNAUTHORIZED);
        }

        const token = authHeader.split('Bearer ')[1];

        if (!token) {
            return sendError(res, ERROR_MESSAGES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
        }

        // Verify standard JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // logger.info("decoded", decoded);
        // Attach user info to request
        req.user = {
            uid: decoded.uid,
            email: decoded.email,
            // role: decoded.role || 'viewer'
        };

        next();
    } catch (error) {
        logger.error('Token verification failed:', error);

        if (error.name === 'TokenExpiredError') {
            return sendError(res, ERROR_MESSAGES.TOKEN_EXPIRED, HTTP_STATUS.UNAUTHORIZED);
        }

        return sendError(res, ERROR_MESSAGES.TOKEN_INVALID, HTTP_STATUS.UNAUTHORIZED);
    }
};

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split('Bearer ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = {
                uid: decoded.uid,
                email: decoded.email,
                role: decoded.role || 'viewer'
            };
        }

        next();
    } catch (error) {
        // Continue without authentication
        next();
    }
};

module.exports = {
    verifyToken,
    optionalAuth
};
