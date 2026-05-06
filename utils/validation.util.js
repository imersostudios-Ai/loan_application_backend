/**
 * Custom Validation Utilities
 */

const { LOAN_TYPES } = require('./constants.util');

/**
 * Validate tenure based on loan type
 */
const validateTenure = (loanType, tenure) => {
    const type = LOAN_TYPES[loanType];

    if (!type) {
        return {
            isValid: false,
            message: 'Invalid loan type'
        };
    }

    if (tenure < type.minTenure || tenure > type.maxTenure) {
        return {
            isValid: false,
            message: `Tenure for ${type.name} must be between ${type.minTenure} and ${type.maxTenure} months`
        };
    }

    return {
        isValid: true,
        message: 'Valid tenure'
    };
};

/**
 * Validate email format
 */
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate date format (YYYY-MM-DD or ISO)
 */
const isValidDate = (dateString) => {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
};

/**
 * Validate positive number
 */
const isPositiveNumber = (value) => {
    return !isNaN(value) && parseFloat(value) > 0;
};

/**
 * Validate withdrawal total against net loan amount
 */
const validateWithdrawalTotal = (withdrawals, netLoanAmount) => {
    const totalWithdrawals = withdrawals.reduce((sum, w) => sum + parseFloat(w.amount), 0);

    if (totalWithdrawals > netLoanAmount) {
        return {
            isValid: false,
            message: `Total withdrawals (${totalWithdrawals}) exceed net loan amount (${netLoanAmount})`,
            totalWithdrawals,
            remaining: 0
        };
    }

    return {
        isValid: true,
        message: 'Valid withdrawal total',
        totalWithdrawals,
        remaining: netLoanAmount - totalWithdrawals
    };
};

module.exports = {
    validateTenure,
    isValidEmail,
    isValidDate,
    isPositiveNumber,
    validateWithdrawalTotal
};
