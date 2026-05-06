/**
 * User Model Schema Definition
 */

const { COLLECTIONS, USER_ROLES } = require('../utils/constants.util');

/**
 * User Schema
 */
class UserModel {
    constructor(data) {
        this.uid = data.uid || null;
        this.email = data.email || '';
        this.displayName = data.displayName || '';
        this.organizationId = data.organizationId || null;
        this.role = data.role || USER_ROLES.VIEWER;
        this.password = data.password || null; // New field for mock auth
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    /**
     * Convert to plain object for Firestore
     */
    toFirestore() {
        const data = {
            uid: this.uid,
            email: this.email,
            displayName: this.displayName,
            organizationId: this.organizationId,
            password: this.password,
            role: this.role,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };

        // Only include password if it's set (used for mock auth)
        if (this.password) {
            data.password = this.password;
        }

        return data;
    }

    /**
     * Create from Firestore document
     */
    static fromFirestore(doc) {
        const data = doc.data();
        return new UserModel({
            uid: doc.id,
            ...data
        });
    }
}

module.exports = UserModel;
