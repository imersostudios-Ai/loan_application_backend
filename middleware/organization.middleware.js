/**
 * Organization Access Middleware
 */

const { getFirestore } = require('../config/firebase.config');
const { sendError } = require('../utils/response.util');
const { HTTP_STATUS, ERROR_MESSAGES, COLLECTIONS } = require('../utils/constants.util');
const logger = require('../utils/logger.util');

/**
 * Verify user has access to organization
 */
const verifyOrganizationAccess = async (req, res, next) => {
    try {
        const { organizationId } = req.params;
        const userId = req.user.uid;

        if (!organizationId) {
            return sendError(res, 'Organization ID is required', HTTP_STATUS.BAD_REQUEST);
        }

        const db = getFirestore();

        // Get user document
        const userDoc = await db.collection(COLLECTIONS.USERS).doc(userId).get();

        if (!userDoc.exists) {
            return sendError(res, ERROR_MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
        }

        const userData = userDoc.data();

        // Check if user belongs to the organization
        if (userData.organizationId !== organizationId) {
            return sendError(res, ERROR_MESSAGES.NO_ORGANIZATION_ACCESS, HTTP_STATUS.FORBIDDEN);
        }

        // Attach organization ID to request
        req.organizationId = organizationId;

        next();
    } catch (error) {
        logger.error('Organization access verification failed:', error);
        return sendError(res, ERROR_MESSAGES.INTERNAL_ERROR, HTTP_STATUS.INTERNAL_SERVER_ERROR);
    }
};

/**
 * Verify user has access to their own organization
 */
const verifyOwnOrganization = async (req, res, next) => {
    try {
        const userId = req.user.uid;
        const db = getFirestore();

        // Get user document
        const userDoc = await db.collection(COLLECTIONS.USERS).doc(userId).get();

        if (!userDoc.exists) {
            return sendError(res, ERROR_MESSAGES.USER_NOT_FOUND, HTTP_STATUS.NOT_FOUND);
        }

        const userData = userDoc.data();

        if (!userData.organizationId) {
            return sendError(res, 'No organization selected', HTTP_STATUS.BAD_REQUEST);
        }

        // Attach organization ID to request
        req.organizationId = userData.organizationId;

        next();
    } catch (error) {
        logger.error('Organization verification failed:', error);
        return sendError(res, ERROR_MESSAGES.INTERNAL_ERROR, HTTP_STATUS.INTERNAL_SERVER_ERROR);
    }
};

module.exports = {
    verifyOrganizationAccess,
    verifyOwnOrganization
};
