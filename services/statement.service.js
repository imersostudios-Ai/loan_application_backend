/**
 * Statement Generation Service
 * Handles monthly loan statement calculations
 */

const { getLoanById, getLoansByOrganization } = require('./loan.service');
const {
    calculateMonthlyInterest,
    addMonths,
    getMonthKey,
    getFinancialYear,
    getNextFinancialYear,
    parseDate,
    roundToTwo
} = require('../utils/calculation.util');
const { LOAN_TYPES } = require('../utils/constants.util');
const logger = require('../utils/logger.util');

/**
 * Generate monthly loan statement
 */
const generateLoanStatement = async (loanId) => {
    try {
        const loan = await getLoanById(loanId);

        // Find the earliest activity month
        let startMoment = parseDate(loan.startDate);
        let earliestActivity = null;

        loan.withdrawals.forEach(w => {
            const d = parseDate(w.date);
            if (!earliestActivity || d < earliestActivity) earliestActivity = d;
        });

        if (earliestActivity) {
            startMoment = earliestActivity;
        }

        const roi = parseFloat(loan.roi);
        // max month is based on loantype so the max tenure limit
        let maxMonths = parseInt(loan.tenure) || 24;

        if (loan.facilityType && LOAN_TYPES[loan.facilityType]) {
            maxMonths = Math.min(maxMonths, LOAN_TYPES[loan.facilityType].maxTenure);
        }

        // Maps for quick lookup
        const withdrawalMap = {};
        loan.withdrawals.forEach(w => {
            const key = getMonthKey(parseDate(w.date));
            withdrawalMap[key] = (withdrawalMap[key] || 0) + parseFloat(w.amount);
        });

        const repaymentMap = {};
        loan.repayments.forEach(r => {
            const amount = parseFloat(r.amount);
            if (amount > 0) {
                const key = getMonthKey(parseDate(r.date));
                repaymentMap[key] = (repaymentMap[key] || 0) + amount;
            }
        });

        // Filter withdrawals too to be safe
        const activeWithdrawalMap = {};
        Object.keys(withdrawalMap).forEach(key => {
            if (withdrawalMap[key] > 0) activeWithdrawalMap[key] = withdrawalMap[key];
        });

        const monthlyStatements = [];
        let runningBalance = 0;
        let totalInterest = 0;
        let totalRepayment = 0;
        let monthOffset = 0;
        // console.log("loan withdrawal", withdrawalMap);
        // console.log("loan repayment", repaymentMap);
        // Iterate until balance is cleared or we hit safety limit
        const monthlyRate = roi / 100 / 12;

        const SAFETY_LIMIT = 1200; // 100 years safety (optional)

        while (monthOffset < SAFETY_LIMIT) {
            const currentDate = addMonths(startMoment, monthOffset);
            const monthKey = getMonthKey(currentDate);

            const withdrawal = withdrawalMap[monthKey] || 0;
            const principalPaid = repaymentMap[monthKey] || 0;

            const hasFutureWithdrawals = Object.keys(activeWithdrawalMap)
                .some(k => parseDate(k) > currentDate);

            const hasFutureRepayments = Object.keys(repaymentMap)
                .some(k => parseDate(k) > currentDate);

            // Exit early if no balance and no current or future activity
            if (runningBalance <= 0 && withdrawal <= 0 && principalPaid <= 0 && !hasFutureWithdrawals && !hasFutureRepayments) {
                break;
            }

            const opening = runningBalance + withdrawal;
            const interest = opening * monthlyRate;

            // Repayment should only be what the user actually borrowed (opening balance)
            let actualPrincipalPaid = Math.min(principalPaid, opening);

            const monthlyRepayment = actualPrincipalPaid + interest;
            let closing = opening - actualPrincipalPaid;

            if (closing < 1 && closing > -1) closing = 0;

            monthlyStatements.push({
                month: monthKey,
                opening: Math.round(opening),
                withdrawal: Math.round(withdrawal),
                interest: Math.round(interest),
                principalPaid: Math.round(actualPrincipalPaid),
                repayment: Math.round(monthlyRepayment),
                outstandingEnd: Math.round(closing)
            });

            totalInterest += interest;
            totalRepayment += monthlyRepayment;
            runningBalance = closing;
            monthOffset++;
        }

        // Group by Financial Year
        const statementsByFinancialYear = {};
        monthlyStatements.forEach(month => {
            const fy = getFinancialYear(parseDate(month.month));
            if (!statementsByFinancialYear[fy]) {
                statementsByFinancialYear[fy] = [];
            }
            statementsByFinancialYear[fy].push(month);
        });


        return {
            loanId: loan.id,
            loanName: loan.loanName,
            bankName: loan.bankName,
            facilityType: loan.facilityType,
            sanctionedAmount: Math.round(loan.totalLoanRequirement),
            netLoanComponent: Math.round(loan.netTermLoanComponent),
            roi: loan.roi,
            tenure: loan.tenure,
            tenure: loan.tenure,
            monthlyStatements,
            statementsByFinancialYear,
            summary: {
                totalLoanRequirement: Math.round(loan.totalLoanRequirement),
                totalInterest: Math.round(totalInterest),
                totalRepayment: Math.round(totalRepayment),
                closingOutstanding: Math.max(0, Math.round(runningBalance))
            }
        };
    } catch (error) {
        logger.error('Error generating loan statement:', error);
        throw error;
    }
};

/**
 * Generate loan summary with year-wise breakdown
 */
const generateLoanSummary = async (loanId) => {
    try {
        const statement = await generateLoanStatement(loanId);

        let yearWiseSummary = {};

        // Pass 1: Accumulate totals per Financial Year
        statement.monthlyStatements.forEach((month, index) => {
            month.index = index + 1;

            const date = parseDate(month.month);
            const fy = getFinancialYear(date);

            if (!yearWiseSummary[fy]) {
                yearWiseSummary[fy] = {
                    principalRepayment: {
                        newLoans: 0,
                        total: 0
                    },
                    interestRepayment: {
                        interest: 0,
                        total: 0
                    },
                    liabilityAnalysis: { // Initialize, but values will be set in Pass 2
                        currentLiabilities: 0,
                        longTermLiabilities: 0,
                        loanOutstanding: 0,
                        interestPayableNext12Months: 0
                    }
                };
            }

            // Principal
            yearWiseSummary[fy].principalRepayment.newLoans += month.withdrawal;
            yearWiseSummary[fy].principalRepayment.total += month.principalPaid;

            // Interest (fully serviced every month)
            yearWiseSummary[fy].interestRepayment.interest += month.interest;
            yearWiseSummary[fy].interestRepayment.total += month.interest;

            // Closing Outstanding for the year
            yearWiseSummary[fy].liabilityAnalysis.loanOutstanding = month.outstandingEnd;
        });

        // Remove years with 0 outstanding and no activity if they are generated by mistake (cleanup)
        // However, better to rely on generateLoanStatement breaking correctly. 
        // But if there is a trailing year with all zeros, remove it.
        Object.keys(yearWiseSummary).forEach(fy => {
            const data = yearWiseSummary[fy];
            const hasActivity = data.principalRepayment.newLoans > 0 ||
                data.principalRepayment.total > 0 ||
                data.interestRepayment.total > 0;
            // If no activity and outstanding is 0 (and previous year was likely 0), it's redundant.
            // But simpler: just trust the aggregation. If needed, we can filter.
            // Let's implement Pass 2 which is the critical fix.
        });


        // Pass 2: Calculate Liability Analysis (requires looking at Next FY)
        Object.keys(yearWiseSummary).forEach(fy => {
            const data = yearWiseSummary[fy];

            // Rounding for display
            data.principalRepayment.newLoans = roundToTwo(data.principalRepayment.newLoans);
            data.principalRepayment.total = roundToTwo(data.principalRepayment.total);
            data.interestRepayment.interest = roundToTwo(data.interestRepayment.interest);
            data.interestRepayment.total = roundToTwo(data.interestRepayment.total);
            data.liabilityAnalysis.loanOutstanding = roundToTwo(data.liabilityAnalysis.loanOutstanding);

            if (statement.facilityType === 'Cash Credit') {
                // CC / OD: Entire outstanding is current liability
                data.liabilityAnalysis.currentLiabilities = data.liabilityAnalysis.loanOutstanding;
                data.liabilityAnalysis.longTermLiabilities = 0;
                data.liabilityAnalysis.interestPayableNext12Months = 0; // Or estimate based on current outstanding, but req says next year actuals
            } else {
                // Term Loan: Next 12 months principal + interest = Current
                const nextFY = getNextFinancialYear(fy);
                const nextYearData = yearWiseSummary[nextFY];

                if (nextYearData) {
                    const nextYearPrincipal = roundToTwo(nextYearData.principalRepayment.total);
                    const nextYearInterest = roundToTwo(nextYearData.interestRepayment.total);

                    // Interest Payable in next 12 months is simply the next FY's total interest
                    data.liabilityAnalysis.interestPayableNext12Months = nextYearInterest;

                    // Current Liability is ONLY the principal repayment for the next 12 months
                    data.liabilityAnalysis.currentLiabilities = nextYearPrincipal;

                    data.liabilityAnalysis.longTermLiabilities =
                        roundToTwo(
                            Math.max(
                                0,
                                data.liabilityAnalysis.loanOutstanding - nextYearPrincipal
                            )
                        );
                } else {
                    // If no next year, that means loan ends or is fully paid.
                    data.liabilityAnalysis.interestPayableNext12Months = 0;
                    data.liabilityAnalysis.currentLiabilities = data.liabilityAnalysis.loanOutstanding;
                    data.liabilityAnalysis.longTermLiabilities = 0;
                }
            }

            // Add Total Repayment metric
            data.totalRepayment = roundToTwo(data.principalRepayment.total + data.interestRepayment.total);
        });

        // Filter out completely empty years (no activity, 0 outstanding) that might have slipped in
        const cleanedSummary = {};
        Object.keys(yearWiseSummary).forEach(fy => {
            const d = yearWiseSummary[fy];
            const isZeroState = d.liabilityAnalysis.loanOutstanding === 0 &&
                d.principalRepayment.total === 0 &&
                d.interestRepayment.total === 0 &&
                d.principalRepayment.newLoans === 0;
            if (!isZeroState) {
                cleanedSummary[fy] = d;
            }
        });

        return {
            ...statement,
            yearWiseSummary: cleanedSummary
        };

    } catch (error) {
        logger.error('Error generating loan summary:', error);
        throw error;
    }
};


/**
 * Get simplified yearly summary for loan
 */
const getLoanYearlySummary = async (loanId) => {
    try {
        const fullSummary = await generateLoanSummary(loanId);

        const simplifiedSummary = {};

        Object.keys(fullSummary.yearWiseSummary).forEach(fy => {
            const data = fullSummary.yearWiseSummary[fy];
            simplifiedSummary[fy] = {
                totalRepayment: data.totalRepayment,
                interestRepayment: data.interestRepayment.total,
                principalRepayment: data.principalRepayment.total,
                totalOutstanding: data.liabilityAnalysis.loanOutstanding
            };
        });

        return simplifiedSummary;
    } catch (error) {
        logger.error('Error getting loan yearly summary:', error);
        throw error;
    }
};


/**
 * Generate organization-wide overview
 */
const generateOrganizationOverview = async (organizationId, userId) => {
    try {
        const loans = await getLoansByOrganization(organizationId, {}, userId);

        let totalSanctioned = 0;
        let totalOutstanding = 0;
        let totalInterestPaid = 0;
        let totalRepaymentMade = 0;

        const loanReports = await Promise.all(loans.map(async (loan) => {
            const statement = await generateLoanStatement(loan.id);

            totalSanctioned += parseFloat(statement.sanctionedAmount || 0);
            totalOutstanding += parseFloat(statement.summary.closingOutstanding || 0);
            totalInterestPaid += parseFloat(statement.summary.totalInterest || 0);
            totalRepaymentMade += parseFloat(statement.summary.totalRepayment || 0);

            return {
                loanId: loan.id,
                loanName: loan.loanName,
                bankName: loan.bankName,
                sanctionedAmount: statement.sanctionedAmount,
                outstanding: statement.summary.closingOutstanding,
                status: loan.status
            };
        }));

        return {
            organizationId,
            summary: {
                totalLoans: loans.length,
                totalSanctioned: roundToTwo(totalSanctioned),
                totalOutstanding: roundToTwo(totalOutstanding),
                totalInterestPaid: roundToTwo(totalInterestPaid),
                totalRepaymentMade: roundToTwo(totalRepaymentMade)
            },
            loanDetails: loanReports
        };
    } catch (error) {
        logger.error('Error generating organization overview:', error);
        throw error;
    }
};

module.exports = {
    generateLoanStatement,
    generateLoanSummary,
    generateOrganizationOverview,
    getLoanYearlySummary
};
