/**
 * Loan Routes
 */

const express = require('express');
const router = express.Router();
const loanController = require('../controllers/loan.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { verifyOwnOrganization } = require('../middleware/organization.middleware');
const {
    validateCreateLoan,
    validateUpdateLoan,
    validateWithdrawal,
    validateRepayment,
    validateLoanId
} = require('../middleware/validation.middleware');

/**
 * @swagger
 * tags:
 *   name: Loans
 *   description: Loan management endpoints
 */

// All routes require authentication and organization
router.use(verifyToken);
// router.use(verifyOwnOrganization);

// Loan CRUD
router.get('/', loanController.getLoans);
router.post('/', validateCreateLoan, loanController.createLoan);
router.get('/:id', validateLoanId, loanController.getLoanById);
router.put('/:id', validateLoanId, validateUpdateLoan, loanController.updateLoan);
router.delete('/:id', validateLoanId, loanController.deleteLoan);

// Withdrawal management
router.post('/:id/withdrawals', validateLoanId, validateWithdrawal, loanController.addWithdrawal);
router.get('/:id/withdrawals', validateLoanId, loanController.getWithdrawals);
router.put('/:id/withdrawals/:withdrawalId', validateLoanId, validateWithdrawal, loanController.updateWithdrawal);
router.delete('/:id/withdrawals/:withdrawalId', validateLoanId, loanController.deleteWithdrawal);

// Repayment management
router.post('/:id/repayments', validateLoanId, validateRepayment, loanController.addRepayment);
router.get('/:id/repayments', validateLoanId, loanController.getRepayments);
router.put('/:id/repayments/:repaymentId', validateLoanId, validateRepayment, loanController.updateRepayment);
router.delete('/:id/repayments/:repaymentId', validateLoanId, loanController.deleteRepayment);

// Statement and summary
router.get('/reports/overview', loanController.getOrganizationOverview);
router.get('/:id/statement', validateLoanId, loanController.generateStatement);
router.get('/:id/summary', validateLoanId, loanController.getLoanSummary);
router.get('/:id/overview', validateLoanId, loanController.getLoanOverview);
router.get('/:id/yearly-summary', validateLoanId, loanController.getLoanYearlySummary);

module.exports = router;
