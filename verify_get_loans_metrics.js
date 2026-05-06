const path = require('path');

// Mock logger
const loggerMock = {
    info: console.log,
    error: console.error,
    warn: console.warn
};

// Mock dependencies for statement.service
const constantsMock = {
    LOAN_TYPES: {
        'Term Loan': { maxTenure: 120 }
    },
    COLLECTIONS: {
        LOANS: 'loans'
    }
};

// We need to be careful with circular dependencies. 
// loan.service requires statement.service
// statement.service requires loan.service

// Let's mock the db part for loan.service
const firestoreMock = {
    getFirestore: () => ({
        collection: () => ({
            where: () => ({
                where: () => ({
                    get: async () => ({
                        docs: [
                            {
                                id: 'loan_123',
                                data: () => ({
                                    loanId: 'L001',
                                    loanName: 'Test Loan',
                                    bankName: 'Test Bank',
                                    facilityType: 'Term Loan',
                                    totalLoanRequirement: 1000000,
                                    netTermLoanComponent: 1000000,
                                    roi: 10,
                                    tenure: 12,
                                    startDate: '2023-04-01',
                                    withdrawals: [{ id: 'w1', date: '2023-04-01', amount: '1000000' }],
                                    repayments: []
                                })
                            }
                        ]
                    })
                })
            })
        })
    })
};

require.cache[require.resolve('./config/firebase.config')] = {
    exports: firestoreMock
};

require.cache[require.resolve('./utils/logger.util')] = {
    exports: loggerMock
};

require.cache[require.resolve('./utils/constants.util')] = {
    exports: constantsMock
};

// Import services
const loanService = require('./services/loan.service');

async function run() {
    try {
        console.log('--- Testing getLoansByOrganization ---');
        const loans = await loanService.getLoansByOrganization('org_123', {}, 'user_123');

        if (loans.length > 0) {
            const loan = loans[0];
            console.log('Loan ID:', loan.id);
            console.log('Loan Name:', loan.loanName);

            if (loan.yearWiseSummary) {
                console.log('✅ SUCCESS: loan.yearWiseSummary found.');
                const fy2324 = loan.yearWiseSummary['2023-24'];
                if (fy2324) {
                    console.log('FY 2023-24 Metrics:');
                    console.log('- totalRepayment:', fy2324.totalRepayment);
                    console.log('- interestRepayment.total:', fy2324.interestRepayment.total);
                    console.log('- principalRepayment.total:', fy2324.principalRepayment.total);
                    console.log('- totalOutstanding:', fy2324.liabilityAnalysis.loanOutstanding);

                    if (fy2324.totalRepayment !== undefined) {
                        console.log('✅ SUCCESS: totalRepayment metric is present.');
                    } else {
                        console.log('❌ FAILURE: totalRepayment metric is missing.');
                    }
                } else {
                    console.log('❌ FAILURE: FY 2023-24 summary missing.');
                }
            } else {
                console.log('❌ FAILURE: loan.yearWiseSummary is missing.');
            }
        } else {
            console.log('❌ FAILURE: No loans returned.');
        }

    } catch (e) {
        console.error('Execution Error:', e);
    }
}

run();
