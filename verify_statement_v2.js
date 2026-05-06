const path = require('path');

// Mock logger
const loggerMock = {
    info: console.log,
    error: console.error,
    warn: console.warn
};

// Mock loan service
const loanServiceMock = {
    getLoanById: async (id) => ({
        id: 'loan_123',
        loanName: 'Test Term Loan',
        bankName: 'Test Bank',
        facilityType: 'Term Loan',
        totalLoanRequirement: 1200000,
        netTermLoanComponent: 1200000,
        roi: 10,
        tenure: 24, // 2 Years
        startDate: '2023-04-01',
        withdrawals: [
            { id: 'w1', date: '2023-04-01', amount: '1200000' },
            { id: 'w2', date: '2025-05-01', amount: '0' } // Should be ignored
        ],
        repayments: [
            { id: 'r1', date: '2025-04-01', amount: '0' } // Should be ignored
        ]
    }),
    getLoansByOrganization: async () => []
};

// Mock Constants
const constantsMock = {
    LOAN_TYPES: {
        'Term Loan': { maxTenure: 120 }
    }
};


require.cache[require.resolve('./services/loan.service')] = {
    id: require.resolve('./services/loan.service'),
    filename: require.resolve('./services/loan.service'),
    loaded: true,
    exports: loanServiceMock
};

require.cache[require.resolve('./utils/logger.util')] = {
    id: require.resolve('./utils/logger.util'),
    filename: require.resolve('./utils/logger.util'),
    loaded: true,
    exports: loggerMock
};

require.cache[require.resolve('./utils/constants.util')] = {
    id: require.resolve('./utils/constants.util'),
    filename: require.resolve('./utils/constants.util'),
    loaded: true,
    exports: constantsMock
};

// Now import the service under test
const { generateLoanSummary } = require('./services/statement.service');

async function run() {
    try {
        console.log('Generating summary for Term Loan starting 2023-04-01...');
        const result = await generateLoanSummary('loan_123');

        const outputPath = path.resolve(__dirname, 'verification_output_v2.json');
        const fs = require('fs');
        fs.writeFileSync(outputPath, JSON.stringify(result, null, 2)); // Save full result
        console.log(`Output written to ${outputPath}`);

        // Verify key requirements
        const fy2324 = result.yearWiseSummary['2023-24'];
        const fy2425 = result.yearWiseSummary['2024-25'];
        const fy2526 = result.yearWiseSummary['2025-26']; // Should NOT exist

        console.log('\n--- Verification ---');

        if (fy2324 && fy2425) {
            console.log(`[PASS] FY 23-24 and 24-25 exist.`);

            // Check Interest Payable Logic (Cross-Year)
            const interestPaidNextYear = fy2425.interestRepayment.total;
            const interestPayablePredicted = fy2324.liabilityAnalysis.interestPayableNext12Months;

            console.log(`FY 23-24 Interest Payable Next 12 Months: ${interestPayablePredicted}`);
            console.log(`FY 24-25 Total Interest: ${interestPaidNextYear}`);

            if (interestPayablePredicted === interestPaidNextYear && interestPaidNextYear > 0) {
                console.log('✅ SUCCESS: Interest Payable calculation is correct.');
            } else {
                console.log('❌ FAILURE: Interest mismatch or zero.');
            }

            // Check Empty Year Removal
            if (!fy2526) {
                console.log('✅ SUCCESS: Empty FY 2025-26 was correctly removed/not generated.');
            } else {
                console.log('❌ FAILURE: Empty FY 2025-26 exists (should be removed).', fy2526);
            }

        } else {
            console.log('❌ FAILURE: Missing expected financial years.');
        }

    } catch (e) {
        console.error('Execution Error:', e);
    }
}

run();
