/**
 * Authentication Service
 */

const { getAuth, getFirestore } = require('../config/firebase.config');
const jwt = require('jsonwebtoken');
const { COLLECTIONS, ERROR_MESSAGES } = require('../utils/constants.util');
const UserModel = require('../models/user.model');
const logger = require('../utils/logger.util');

/**
 * Create a new user account
 */
const createUser = async (email, password, displayName = '') => {
    try {
        let uid;

        if (process.env.USE_MOCK_AUTH === 'true') {
            // Check if user already exists
            const db = getFirestore();
            const existingUser = await db.collection(COLLECTIONS.USERS).where('email', '==', email).limit(1).get();

            if (!existingUser.empty) {
                const error = new Error(ERROR_MESSAGES.USER_ALREADY_EXISTS);
                error.code = 'auth/email-already-in-use';
                throw error;
            }

            uid = 'mock-' + Date.now();
            logger.info(`[MOCK AUTH] Bypassing Firebase Auth for user creation: ${uid}`);
        } else {
            // Create user in Firebase Auth
            const userRecord = await getAuth().createUser({
                email,
                password,
                displayName
            });
            uid = userRecord.uid;
        }

        // Create user document in Firestore
        const db = getFirestore();
        const userData = new UserModel({
            uid: uid,
            email: email,
            displayName: displayName || email.split('@')[0],
            password: password,
            organizationId: null,
            role: 'viewer'
        });

        await db.collection(COLLECTIONS.USERS).doc(uid).set(userData.toFirestore());

        logger.info(`User created: ${uid}`);

        return {
            uid: uid,
            email: email,
            displayName: userData.displayName
        };
    } catch (error) {
        logger.error('Error creating user:', error);
        throw error;
    }
};

/**
 * Sign in user and generate custom token
 */
const signInUser = async (email, password) => {
    try {
        if (process.env.USE_MOCK_AUTH === 'true') {
            logger.info(`[MOCK AUTH] Bypassing Firebase Auth for sign in: ${email}`);

            const db = getFirestore();
            const snapshot = await db.collection(COLLECTIONS.USERS).where('email', '==', email).limit(1).get();

            if (snapshot.empty) {
                const error = new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
                error.code = 'auth/user-not-found';
                throw error;
            }

            const doc = snapshot.docs[0];
            const userData = doc.data();
            const uid = doc.id;

            // Validate password for mock auth
            if (userData.password !== password) {
                const error = new Error(ERROR_MESSAGES.INVALID_CREDENTIALS);
                error.code = 'auth/wrong-password';
                throw error;
            }

            // Generate standard JWT token for mock user
            const token = jwt.sign(
                {
                    uid: uid,
                    email: email,
                    role: userData?.role || 'viewer'
                },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
            );

            return {
                uid: uid,
                email: email,
                displayName: userData?.displayName || 'Mock User',
                organizationId: userData?.organizationId || null,
                role: userData?.role || 'viewer',
                token
            };
        }

        // Note: Firebase Admin SDK doesn't support password verification
        // In production, you should use Firebase Client SDK on frontend
        // or implement your own password verification

        // Get user by email
        const userRecord = await getAuth().getUserByEmail(email);

        // Get user data from Firestore
        const db = getFirestore();
        const userDoc = await db.collection(COLLECTIONS.USERS).doc(userRecord.uid).get();

        let userData = null;
        if (userDoc.exists) {
            userData = userDoc.data();
        }

        // Generate standard JWT token
        const token = jwt.sign(
            {
                uid: userRecord.uid,
                email: userRecord.email,
                role: userData?.role || 'viewer'
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
        );

        logger.info(`User signed in with JWT: ${userRecord.uid}`);

        return {
            uid: userRecord.uid,
            email: userRecord.email,
            displayName: userRecord.displayName || userData?.displayName,
            organizationId: userData?.organizationId || null,
            role: userData?.role || 'viewer',
            token
        };
    } catch (error) {
        logger.error('Error signing in user:', error);
        throw error;
    }
};

/**
 * Get user by ID
 */
const getUserById = async (uid) => {
    try {
        const db = getFirestore();
        const userDoc = await db.collection(COLLECTIONS.USERS).doc(uid).get();

        if (!userDoc.exists) {
            throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
        }

        return UserModel.fromFirestore(userDoc);
    } catch (error) {
        logger.error('Error getting user:', error);
        throw error;
    }
};

/**
 * Update user organization
 */
const updateUserOrganization = async (uid, organizationId) => {
    try {
        const db = getFirestore();

        await db.collection(COLLECTIONS.USERS).doc(uid).update({
            organizationId,
            updatedAt: new Date().toISOString()
        });

        logger.info(`User ${uid} organization updated to ${organizationId}`);

        return true;
    } catch (error) {
        logger.error('Error updating user organization:', error);
        throw error;
    }
};

module.exports = {
    createUser,
    signInUser,
    getUserById,
    updateUserOrganization
};
