/**
 * Financial Calculation Utilities
 */

/**
 * Calculate monthly interest
 * @param {number} principal - Principal amount
 * @param {number} annualRate - Annual interest rate (percentage)
 * @returns {number} Monthly interest amount
 */
const calculateMonthlyInterest = (principal, annualRate) => {
    const monthlyRate = annualRate / 12 / 100;
    return principal * monthlyRate;
};

/**
 * Calculate EMI for term loans
 * @param {number} principal - Loan principal
 * @param {number} annualRate - Annual interest rate (percentage)
 * @param {number} tenureMonths - Loan tenure in months
 * @returns {number} EMI amount
 */
const calculateEMI = (principal, annualRate, tenureMonths) => {
    const monthlyRate = annualRate / 12 / 100;

    if (monthlyRate === 0) {
        return principal / tenureMonths;
    }

    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths) /
        (Math.pow(1 + monthlyRate, tenureMonths) - 1);

    return Math.round(emi * 100) / 100;
};

/**
 * Add months to a date
 * @param {Date} date - Starting date
 * @param {number} months - Number of months to add
 * @returns {Date} New date
 */
const addMonths = (date, months) => {
    const newDate = new Date(date);
    newDate.setMonth(newDate.getMonth() + months);
    return newDate;
};

/**
 * Get month key in format YYYY-MM-DD (20th of each month)
 * @param {Date} date - Date object
 * @returns {string} Formatted date string
 */
const getMonthKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}-20`;
};

/**
 * Get financial year from date
 * @param {Date} date - Date object
 * @returns {string} Financial year (e.g., "2025-26")
 */
const getFinancialYear = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;

    if (month >= 4) {
        return `${year}-${String(year + 1).slice(-2)}`;
    } else {
        return `${year - 1}-${String(year).slice(-2)}`;
    }
};

/**
 * Parse date string to Date object
 * @param {string} dateString - Date string
 * @returns {Date} Date object
 */
const parseDate = (dateString) => {
    return new Date(dateString);
};

/**
 * Format number to 2 decimal places
 * @param {number} num - Number to format
 * @returns {number} Formatted number
 */
const roundToTwo = (num) => {
    return Math.round(num * 100) / 100;
};

/**
 * Get next financial year string
 * @param {string} fy - Financial year (e.g., "2024-25")
 * @returns {string} Next financial year (e.g., "2025-26")
 */
const getNextFinancialYear = (fy) => {
    const startYear = parseInt(fy.split('-')[0]);
    const nextStart = startYear + 1;
    const nextEnd = nextStart + 1;
    return `${nextStart}-${String(nextEnd).slice(-2)}`;
};

module.exports = {
    calculateMonthlyInterest,
    calculateEMI,
    addMonths,
    getMonthKey,
    getFinancialYear,
    getNextFinancialYear,
    parseDate,
    roundToTwo
};
