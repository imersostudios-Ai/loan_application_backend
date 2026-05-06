/**
 * Organization Model Schema Definition
 */

/**
 * Organization Schema
 */
class OrganizationModel {
    constructor(data) {
        this.id = data.id || null;
        this.name = data.name || '';
        this.description = data.description || '';
        this.organizationCode = data.organizationCode || null;
        this.GSTNumber = data.GSTNumber || null;
        this.address = data.address || null;
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    /**
     * Convert to plain object for Firestore
     */
    toFirestore() {
        return {
            name: this.name,
            description: this.description,
            organizationCode: this.organizationCode,
            GSTNumber: this.GSTNumber,
            address: this.address,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }

    /**
     * Create from Firestore document
     */
    static fromFirestore(doc) {
        const data = doc.data();
        return new OrganizationModel({
            id: doc.id,
            ...data
        });
    }
}

module.exports = OrganizationModel;
