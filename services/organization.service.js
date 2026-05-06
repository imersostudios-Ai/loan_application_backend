/**
 * Organization Service
 */

const { getFirestore } = require('../config/firebase.config');
const { COLLECTIONS, ERROR_MESSAGES } = require('../utils/constants.util');
const OrganizationModel = require('../models/organization.model');
const logger = require('../utils/logger.util');

/**
 * Get all organizations
 */
const getAllOrganizations = async () => {
    try {
        const db = getFirestore();
        const snapshot = await db.collection(COLLECTIONS.ORGANIZATIONS).get();

        const organizations = [];
        snapshot.forEach(doc => {
            organizations.push(OrganizationModel.fromFirestore(doc));
        });

        return organizations;
    } catch (error) {
        logger.error('Error getting organizations:', error);
        throw error;
    }
};

/**
 * Get organization by ID
 */
const getOrganizationById = async (id) => {
    try {
        const db = getFirestore();
        const doc = await db.collection(COLLECTIONS.ORGANIZATIONS).doc(id).get();

        if (!doc.exists) {
            throw new Error(ERROR_MESSAGES.ORGANIZATION_NOT_FOUND);
        }

        return OrganizationModel.fromFirestore(doc);
    } catch (error) {
        logger.error('Error getting organization:', error);
        throw error;
    }
};

/**
 * Create a new organization
 */
const createOrganization = async (name, description = '', organizationCode, GSTNumber, address) => {
    try {
        const db = getFirestore();

        const orgData = new OrganizationModel({
            name,
            description,
            organizationCode,
            GSTNumber,
            address
        });

        const docRef = await db.collection(COLLECTIONS.ORGANIZATIONS).add(orgData.toFirestore());

        logger.info(`Organization created: ${docRef.id}`);

        return {
            id: docRef.id,
            ...orgData.toFirestore()
        };
    } catch (error) {
        logger.error('Error creating organization:', error);
        throw error;
    }
};

/**
 * Update organization
 */
const updateOrganization = async (id, updates) => {
    try {
        const db = getFirestore();

        const updateData = {
            ...updates,
            updatedAt: new Date().toISOString()
        };

        await db.collection(COLLECTIONS.ORGANIZATIONS).doc(id).update(updateData);

        logger.info(`Organization updated: ${id}`);

        return await getOrganizationById(id);
    } catch (error) {
        logger.error('Error updating organization:', error);
        throw error;
    }
};

/**
 * Delete organization
 */
const deleteOrganization = async (id) => {
    try {
        const db = getFirestore();
        await db.collection(COLLECTIONS.ORGANIZATIONS).doc(id).delete();

        logger.info(`Organization deleted: ${id}`);

        return true;
    } catch (error) {
        logger.error('Error deleting organization:', error);
        throw error;
    }
};

module.exports = {
    getAllOrganizations,
    getOrganizationById,
    createOrganization,
    updateOrganization,
    deleteOrganization
};
