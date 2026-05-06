const path = require('path');
const fs = require('fs');

// Mock logger
const loggerMock = {
    info: console.log,
    error: console.error,
    warn: console.warn
};

// Mock loan service
const loanServiceMock = {
    getLoanById: async (id) => {
        if (id === 'loan_123') {
            return {
                id: 'loan_123',
                loanName: 'Test LC Loan',
                bankName: 'Test Bank',
                facilityType: 'Term Loan',
                totalLoanRequirement: 1000000, // 10 Lakhs Approved
                netTermLoanComponent: 1000000,
                lcNeeded: true,
                lcMaturityDate: '2024-03-31',
                roi: 12,
                tenure: 12,
                startDate: '2023-04-01',
                withdrawals: [
                    { id: 'w1', date: '2023-04-01', amount: '800000', isLC: true } // Only 8 Lakhs Withdrawn
                ],
                repayments: [
                    // Planned repayment that exceeds actual withdrawal
                    { id: 'r1', date: '2024-03-01', amount: '1000000' }
                ]
            };
        }
        return null;
    },
    getLoansByOrganization: async () => []
};

// Mock Constants
const constantsMock = {
    LOAN_TYPES: {
        'Term Loan': { maxTenure: 120 }
    }
};

require.cache[require.resolve('./services/loan.service')] = { exports: loanServiceMock };
require.cache[require.resolve('./utils/logger.util')] = { exports: loggerMock };
require.cache[require.resolve('./utils/constants.util')] = { exports: constantsMock };

const { generateLoanStatement } = require('./services/statement.service');

async function test() {
    try {
        console.log('Testing LC and Withdrawal-based repayment...');
        const result = await generateLoanStatement('loan_123');

        console.log('\n--- Verification ---');

        // Check if repayment was capped
        const repaymentMonth = result.monthlyStatements.find(m => m.principalPaid > 0);
        console.log(`Planned Repayment: 1,000,000`);
        console.log(`Actual Principal Paid: ${repaymentMonth.principalPaid}`);

        if (repaymentMonth.principalPaid === 800000) {
            console.log('✅ SUCCESS: Repayment was capped at actual withdrawal (800,000).');
        } else {
            console.log(`❌ FAILURE: Repayment was ${repaymentMonth.principalPaid}, expected 800,000.`);
        }

        // Check total repayment in summary
        console.log(`Total Repayment in Summary: ${result.summary.totalRepayment}`);
        // 800,000 principal + interest (which is roughly 12 months * 800,000 * 1% = 96,000)
        if (result.summary.totalRepayment < 1000000) {
            console.log('✅ SUCCESS: Total repayment correctly reflects only withdrawn amount + interest.');
        } else {
            console.log('❌ FAILURE: Total repayment seems too high.');
        }

        const outputPath = path.resolve(__dirname, 'verification_lc_output.json');
        fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
        console.log(`Full output written to ${outputPath}`);

    } catch (e) {
        console.error('Test Error:', e);
    }
}

test();
