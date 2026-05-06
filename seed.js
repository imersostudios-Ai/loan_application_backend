/**
 * Test Data Seeder for Development
 * Use this to create test organizations directly in Firestore
 */

const { getFirestore } = require('./config/firebase.config');
const { COLLECTIONS } = require('./utils/constants.util');
const OrganizationModel = require('./models/organization.model');

async function seedTestData() {
    try {
        console.log('🌱 Seeding test data...');

        const db = getFirestore();

        // Create test organizations
        const organizations = [
            {
                name: 'ABC Corporation',
                description: 'Main corporate entity'
            },
            {
                name: 'XYZ Industries',
                description: 'Manufacturing division'
            },
            {
                name: 'Tech Ventures Ltd',
                description: 'Technology investments'
            }
        ];

        let firstOrgId = null;
        for (const orgData of organizations) {
            const org = new OrganizationModel(orgData);
            const docRef = await db.collection(COLLECTIONS.ORGANIZATIONS).add(org.toFirestore());
            console.log(`✅ Created organization: ${orgData.name} (ID: ${docRef.id})`);
            if (!firstOrgId) firstOrgId = docRef.id;
        }

        // Create a mock user for development
        const mockUserId = 'test-user-123';
        await db.collection(COLLECTIONS.USERS).doc(mockUserId).set({
            uid: mockUserId,
            email: 'admin@example.com',
            displayName: 'Admin User',
            organizationId: firstOrgId,
            role: 'admin',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
        console.log(`✅ Created mock user: admin@example.com (Org: ${firstOrgId})`);

        console.log('\n🎉 Test data seeded successfully!');
        console.log('\n🚀 MOCK AUTH ENABLED:');
        console.log('1. Use Organization ID:', firstOrgId);
        console.log('2. Mock User ID:', mockUserId);
        console.log('\nYou can now test loan APIs without Firebase login!');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding data:', error);
        process.exit(1);
    }
}

// Run if called directly
if (require.main === module) {
    seedTestData();
}

module.exports = { seedTestData };
