const { getFirestore } = require('./config/firebase.config');
const loanService = require('./services/loan.service');

async function verifyFilters() {
    try {
        console.log('--- Starting Verification ---');

        const organizationId = '66N8HicXN6d0X58T05Qn'; // Using firstOrgId from seed.js if possible, or a known one

        console.log('\n1. Testing: All Loans (No filters)');
        const allLoans = await loanService.getLoansByOrganization(organizationId, {}, 'test-user-123');
        console.log(`Retrieved ${allLoans.length} loans`);

        console.log('\n2. Testing: Filter by bankName (HDFC)');
        const hdfcLoans = await loanService.getLoansByOrganization(organizationId, { bankName: 'HDFC' }, 'test-user-123');
        console.log(`Retrieved ${hdfcLoans.length} loans from HDFC`);

        console.log('\n3. Testing: Filter by facility (Term Loan)');
        const termLoans = await loanService.getLoansByOrganization(organizationId, { facilityType: 'Term Loan' }, 'test-user-123');
        console.log(`Retrieved ${termLoans.length} Term Loans`);

        console.log('\n4. Testing: Sort by amount ASC');
        const ascLoans = await loanService.getLoansByOrganization(organizationId, { sortByAmount: true }, 'test-user-123');
        console.log('Amounts (ASC):', ascLoans.map(l => l.totalLoanAmount));

        console.log('\n5. Testing: Sort by amount DESC');
        const descLoans = await loanService.getLoansByOrganization(organizationId, { sortByAmount: false }, 'test-user-123');
        console.log('Amounts (DESC):', descLoans.map(l => l.totalLoanAmount));

        process.exit(0);
    } catch (error) {
        console.error('Verification failed:', error);
        process.exit(1);
    }
}

verifyFilters();
