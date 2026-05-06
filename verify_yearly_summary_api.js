const path = require('path');

// Mock logger
const loggerMock = {
    info: console.log,
    error: (...args) => console.error('LOGGER ERROR:', ...args),
    warn: console.warn
};

// Mock Constants
const constantsMock = {
    LOAN_TYPES: {
        'Term Loan': { maxTenure: 120 }
    },
    COLLECTIONS: {
        LOANS: 'loans'
    },
    ERROR_MESSAGES: {
        LOAN_NOT_FOUND: 'Loan not found'
    }
};

require.cache[require.resolve('./utils/logger.util')] = { exports: loggerMock };
require.cache[require.resolve('./utils/constants.util')] = { exports: constantsMock };

const mockLoanData = {
    loanId: 'L001',
    loanName: 'Test Loan',
    bankName: 'Test Bank',
    facilityType: 'Term Loan',
    totalLoanRequirement: 1000000,
    netTermLoanComponent: 1000000,
    roi: 10,
    tenure: 12,
    startDate: '2023-04-01',
    withdrawals: [{ id: 'w1', date: '2023-04-01', amount: 1000000 }],
    repayments: []
};

const firestoreMock = {
    getFirestore: () => ({
        collection: (name) => ({
            doc: (id) => ({
                get: async () => ({
                    exists: true,
                    id: id,
                    data: () => mockLoanData
                })
            })
        })
    })
};

require.cache[require.resolve('./config/firebase.config')] = { exports: firestoreMock };

// Load service
delete require.cache[require.resolve('./services/statement.service')];
const statementService = require('./services/statement.service');

async function run() {
    try {
        console.log('--- Testing getLoanYearlySummary Service Method ---');
        const summary = await statementService.getLoanYearlySummary('loan_123');

        console.log('API Output Structure:');
        console.log(JSON.stringify(summary, null, 2));

        const fy2324 = summary['2023-24'];
        if (fy2324) {
            const keys = Object.keys(fy2324);
            const expectedKeys = ['totalRepayment', 'interestRepayment', 'principalRepayment', 'totalOutstanding'];

            const hasAllKeys = expectedKeys.every(key => keys.includes(key));

            if (hasAllKeys) {
                console.log('✅ SUCCESS: All requested metrics are present.');
            } else {
                console.log('❌ FAILURE: Missing metrics. Found:', keys);
            }
        } else {
            console.log('❌ FAILURE: FY 2023-24 data missing.');
        }

    } catch (e) {
        console.error('Execution Error:', e);
    }
}

run();
