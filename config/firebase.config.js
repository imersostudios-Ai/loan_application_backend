/**
 * Firebase Admin SDK Configuration
 */

const admin = require('firebase-admin');
const logger = require('../utils/logger.util');
require('dotenv').config();

let db = null;

/**
 * Initialize Firebase Admin SDK
 */
const initializeFirebase = () => {
    try {
        // Check if already initialized
        if (admin.apps.length > 0) {
            logger.info('Firebase already initialized');
            return admin.app();
        }

        // Initialize with service account
        const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;

        if (!serviceAccountPath) {
            logger.warn('FIREBASE_SERVICE_ACCOUNT_PATH not found in .env, checking default location');
            const defaultPath = "../loan-tracking-a46ac-firebase.json";
            const serviceAccount = require(defaultPath);

            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                databaseURL: process.env.FIREBASE_DATABASE_URL
            });
        } else {
            const serviceAccount = require(`../${serviceAccountPath}`);

            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
                databaseURL: process.env.FIREBASE_DATABASE_URL
            });
        }

        db = admin.firestore();
        logger.info(`Firebase initialized successfully for project: ${admin.app().options.credential.projectId || 'loan-tracking-a46ac'}`);

        return admin.app();
    } catch (error) {
        logger.error('Error initializing Firebase:', error);
        throw error;
    }
};

/**
 * Get Firestore database instance
 */
const getFirestore = () => {
    if (!db) {
        initializeFirebase();
        db = admin.firestore();
    }
    return db;
};

/**
 * Get Firebase Auth instance
 */
const getAuth = () => {
    return admin.auth();
};



module.exports = {
    initializeFirebase,
    getFirestore,
    getAuth,
    admin
};
