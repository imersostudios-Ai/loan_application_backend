/**
 * Main Routes Index
 */

const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const organizationRoutes = require('./organization.routes');
const loanRoutes = require('./loan.routes');

// API routes
router.use('/auth', authRoutes);
router.use('/organizations', organizationRoutes);
router.use('/loans', loanRoutes);

// Health check
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'API is running',
        timestamp: new Date().toISOString()
    });
});

module.exports = router;
