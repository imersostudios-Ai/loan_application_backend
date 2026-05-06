/**
 * Organization Routes
 */

const express = require('express');
const router = express.Router();
const organizationController = require('../controllers/organization.controller');
const { verifyToken } = require('../middleware/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Organizations
 *   description: Organization management endpoints
 */

// All routes require authentication
router.use(verifyToken);

// Get all organizations
router.get('/', organizationController.getOrganizations);

// Get organization by ID
router.get('/:id', organizationController.getOrganizationById);

// Select organization
router.post('/select/:id', organizationController.selectOrganization);

// Create organization
router.post('/', organizationController.createOrganization);

// Update organization
router.put('/:id', organizationController.updateOrganization);

// Delete organization
router.delete('/:id', organizationController.deleteOrganization);

module.exports = router;
