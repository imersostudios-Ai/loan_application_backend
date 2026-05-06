/**
 * Request Validation Middleware
 */

const { body, param, validationResult } = require('express-validator');
const { sendValidationError } = require('../utils/response.util');
const { LOAN_TYPES, LOAN_STATUS, REPAYMENT_FREQUENCY } = require('../utils/constants.util');
const { validateTenure } = require('../utils/validation.util');

/**
 * Handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const formattedErrors = {};
        errors.array().forEach(error => {
            formattedErrors[error.path] = error.msg;
        });

        return sendValidationError(res, formattedErrors);
    }

    next();
};

/**
 * Validation rules for sign up
 */
const validateSignUp = [
    body('email')
        .isEmail()
        .withMessage('Valid email is required'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
    body('displayName')
        .optional()
        .trim()
        .isLength({ min: 2 })
        .withMessage('Display name must be at least 2 characters'),
    handleValidationErrors
];

/**
 * Validation rules for sign in
 */
const validateSignIn = [
    body('email')
        .isEmail()
        .withMessage('Valid email is required'),
    body('password')
        .notEmpty()
        .withMessage('Password is required'),
    handleValidationErrors
];

/**
 * Validation rules for creating a loan
 */
const validateCreateLoan = [
    body('loanName')
        .trim()
        .notEmpty()
        .withMessage('Loan name is required'),
    body('bankName')
        .trim()
        .notEmpty()
        .withMessage('Bank name is required'),
    body('loanCategory')
        .trim()
        .notEmpty()
        .withMessage('Loan category is required'),
    body('facilityType')
        .isIn(Object.keys(LOAN_TYPES))
        .withMessage('Invalid facility type'),
    body('totalLoanRequirement')
        .isFloat({ min: 0 })
        .withMessage('Total loan requirement must be a positive number'),
    body('roi')
        .isFloat({ min: 0, max: 100 })
        .withMessage('ROI must be between 0 and 100'),
    body('tenure')
        .isInt({ min: 1 })
        .withMessage('Tenure must be a positive integer')
        .custom((value, { req }) => {
            const validation = validateTenure(req.body.facilityType, value);
            if (!validation.isValid) {
                throw new Error(validation.message);
            }
            return true;
        }),
    body('startDate')
        .isISO8601()
        .withMessage('Valid start date is required'),
    body('lcNeeded')
        .optional()
        .isBoolean()
        .withMessage('LC needed must be a boolean'),
    body('lcAmount')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('LC amount must be a positive number'),
    body('netTermLoanComponent')
        .isFloat({ min: 0 })
        .withMessage('Net term loan component must be a positive number'),
    body('moratoriumPeriod')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Moratorium period must be a non-negative integer'),
    body('repaymentFrequency')
        .optional()
        .isIn(Object.values(REPAYMENT_FREQUENCY))
        .withMessage('Invalid repayment frequency'),
    body('status')
        .optional()
        .isIn(Object.values(LOAN_STATUS))
        .withMessage('Invalid status'),
    handleValidationErrors
];

/**
 * Validation rules for updating a loan
 */
const validateUpdateLoan = [
    body('loanName')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Loan name cannot be empty'),
    body('bankName')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Bank name cannot be empty'),
    body('roi')
        .optional()
        .isFloat({ min: 0, max: 100 })
        .withMessage('ROI must be between 0 and 100'),
    body('status')
        .optional()
        .isIn(Object.values(LOAN_STATUS))
        .withMessage('Invalid status'),
    handleValidationErrors
];

/**
 * Validation rules for adding withdrawal
 */
const validateWithdrawal = [
    body('date')
        .isISO8601()
        .withMessage('Valid date is required'),
    body('amount')
        .isFloat({ min: 0.01 })
        .withMessage('Amount must be greater than 0'),
    handleValidationErrors
];

/**
 * Validation rules for adding repayment
 */
const validateRepayment = [
    body('date')
        .isISO8601()
        .withMessage('Valid date is required'),
    body('amount')
        .isFloat({ min: 0.01 })
        .withMessage('Amount must be greater than 0'),
    handleValidationErrors
];

/**
 * Validation for loan ID parameter
 */
const validateLoanId = [
    param('id')
        .notEmpty()
        .withMessage('Loan ID is required'),
    handleValidationErrors
];

module.exports = {
    validateSignUp,
    validateSignIn,
    validateCreateLoan,
    validateUpdateLoan,
    validateWithdrawal,
    validateRepayment,
    validateLoanId,
    handleValidationErrors
};
