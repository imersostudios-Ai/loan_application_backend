/**
 * Organization Controller
 */

const organizationService = require('../services/organization.service');
const authService = require('../services/auth.service');
const { sendSuccess, sendError } = require('../utils/response.util');
const { HTTP_STATUS } = require('../utils/constants.util');
const logger = require('../utils/logger.util');

/**
 * @swagger
 * /api/organizations:
 *   get:
 *     summary: Get all organizations
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of organizations
 */
const getOrganizations = async (req, res, next) => {
    try {
        const organizations = await organizationService.getAllOrganizations();

        return sendSuccess(res, organizations, 'Organizations retrieved successfully');
    } catch (error) {
        logger.error('Get organizations error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/organizations/{id}:
 *   get:
 *     summary: Get organization by ID
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Organization details
 *       404:
 *         description: Organization not found
 */
const getOrganizationById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const organization = await organizationService.getOrganizationById(id);

        return sendSuccess(res, organization, 'Organization retrieved successfully');
    } catch (error) {
        logger.error('Get organization error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/organizations/select/{id}:
 *   post:
 *     summary: Select organization for user
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Organization selected successfully
 */
const selectOrganization = async (req, res, next) => {
    try {
        const { id } = req.params;
        const userId = req.user.uid;

        // Verify organization exists
        const organization = await organizationService.getOrganizationById(id);

        // Update user's organization
        await authService.updateUserOrganization(userId, id);

        return sendSuccess(res, { organizationId: id, organizationName: organization.name || "", organizationCode: organization.organizationCode || "", GSTNumber: organization.GSTNumber || "" }, 'Organization selected successfully');
    } catch (error) {
        logger.error('Select organization error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/organizations:
 *   post:
 *     summary: Create a new organization
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               organizationCode:
 *                 type: string
 *               GSTNumber:
 *                 type: string
 *               address:
 *                 type: string
 *             required:
 *               - name
 *               - organizationCode
 *               - GSTNumber
 *               - address
 *     responses:
 *       200:
 *         description: Organization created successfully
 */
const createOrganization = async (req, res, next) => {
    try {
        const { name, description, organizationCode, GSTNumber, address } = req.body;

        const organization = await organizationService.createOrganization(name, description, organizationCode, GSTNumber, address);

        return sendSuccess(res, organization, 'Organization created successfully');
    } catch (error) {
        logger.error('Create organization error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/organizations/{id}:
 *   put:
 *     summary: Update an organization
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *             required:
 *               - name
 *     responses:
 *       200:
 *         description: Organization updated successfully
 */
const updateOrganization = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;

        const organization = await organizationService.updateOrganization(id, { name, description });

        return sendSuccess(res, organization, 'Organization updated successfully');
    } catch (error) {
        logger.error('Update organization error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/organizations/{id}:
 *   delete:
 *     summary: Delete an organization
 *     tags: [Organizations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Organization deleted successfully
 */
const deleteOrganization = async (req, res, next) => {
    try {
        const { id } = req.params;

        await organizationService.deleteOrganization(id);

        return sendSuccess(res, { organizationId: id }, 'Organization deleted successfully');
    } catch (error) {
        logger.error('Delete organization error:', error);
        next(error);
    }
};

module.exports = {
    getOrganizations,
    getOrganizationById,
    selectOrganization,
    createOrganization,
    updateOrganization,
    deleteOrganization
};
