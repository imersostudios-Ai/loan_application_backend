/**
 * Authentication Routes
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { validateSignUp, validateSignIn } = require('../middleware/validation.middleware');

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: User authentication endpoints
 */

// Sign up
router.post('/signup', validateSignUp, authController.signUp);

// Sign in
router.post('/signin', validateSignIn, authController.signIn);

module.exports = router;
