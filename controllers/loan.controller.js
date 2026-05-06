/**
 * Loan Controller
 */

const loanService = require('../services/loan.service');
const statementService = require('../services/statement.service');
const { sendSuccess, sendError } = require('../utils/response.util');
const { HTTP_STATUS, SUCCESS_MESSAGES, USER_ROLES, ERROR_MESSAGES } = require('../utils/constants.util');
const logger = require('../utils/logger.util');

/**
 * @swagger
 * /api/loans:
 *   get:
 *     summary: Get all loans for organization
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         schema:
 *           type: string
 *         description: Alias for organisationId
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: facilityType
 *         schema:
 *           type: string
 *       - in: query
 *         name: bankName
 *         schema:
 *           type: string
 *       - in: query
 *         name: facility
 *         schema:
 *           type: string
 *         description: Alias for facilityType
 *       - in: query
 *         name: sortByAmount
 *         schema:
 *           type: boolean
 *         description: Sort by loan amount (true for asc, false for desc)
 *     responses:
 *       200:
 *         description: List of loans
 */
const getLoans = async (req, res, next) => {
    try {
        const organizationId = req.query.organizationId;
        const userId = req.user.uid;
        // const userRole = req.user.role || USER_ROLES.VIEWER;

        if (!organizationId) {
            return sendError(res, 'Organization ID is required in query', HTTP_STATUS.BAD_REQUEST);
        }

        const filters = {
            status: req.query.status,
            facilityType: req.query.facility || req.query.facilityType,
            bankName: req.query.bankName,
            sortByAmount: req.query.sortByAmount
        };

        // Admins see all loans in specified organization, others see only their own
        const filterUserId = userId;

        const loans = await loanService.getLoansByOrganization(organizationId, filters, filterUserId);

        return sendSuccess(res, loans, 'Loans retrieved successfully');
    } catch (error) {
        logger.error('Get loans error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}:
 *   get:
 *     summary: Get loan by ID
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Loan details
 */
const getLoanById = async (req, res, next) => {
    try {
        const { id } = req.params;

        const loan = await loanService.getLoanById(id);

        return sendSuccess(res, loan, 'Loan retrieved successfully');
    } catch (error) {
        logger.error('Get loan error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans:
 *   post:
 *     summary: Create a new loan
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Loan'
 *     responses:
 *       201:
 *         description: Loan created successfully
 */
const createLoan = async (req, res, next) => {
    try {
        const userId = req.user.uid;
        const loanData = {
            ...req.body,
            userId
        };

        const loan = await loanService.createLoan(loanData);

        return sendSuccess(res, loan, SUCCESS_MESSAGES.LOAN_CREATED, HTTP_STATUS.CREATED);
    } catch (error) {
        logger.error('Create loan error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}:
 *   put:
 *     summary: Update loan
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Loan'
 *     responses:
 *       200:
 *         description: Loan updated successfully
 */
const updateLoan = async (req, res, next) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        const loan = await loanService.updateLoan(id, updates);

        return sendSuccess(res, loan, SUCCESS_MESSAGES.LOAN_UPDATED);
    } catch (error) {
        logger.error('Update loan error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}:
 *   delete:
 *     summary: Delete loan
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Loan deleted successfully
 */
const deleteLoan = async (req, res, next) => {
    try {
        const { id } = req.params;

        await loanService.deleteLoan(id);

        return sendSuccess(res, null, SUCCESS_MESSAGES.LOAN_DELETED);
    } catch (error) {
        logger.error('Delete loan error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}/withdrawals:
 *   post:
 *     summary: Add withdrawal to loan
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               date: { type: 'string', format: 'date' }
 *               amount: { type: 'number' }
 *               isLC: { type: 'boolean' }
 *     responses:
 *       201:
 *         description: Withdrawal added successfully
 */
const addWithdrawal = async (req, res, next) => {
    try {
        const { id } = req.params;
        const withdrawalData = req.body;

        const withdrawal = await loanService.addWithdrawal(id, withdrawalData);

        return sendSuccess(res, withdrawal, SUCCESS_MESSAGES.WITHDRAWAL_ADDED, HTTP_STATUS.CREATED);
    } catch (error) {
        logger.error('Add withdrawal error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}/withdrawals:
 *   get:
 *     summary: Get withdrawals for loan
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of withdrawals
 */
const getWithdrawals = async (req, res, next) => {
    try {
        const { id } = req.params;

        const loan = await loanService.getLoanById(id);

        return sendSuccess(res, loan.withdrawals, 'Withdrawals retrieved successfully');
    } catch (error) {
        logger.error('Get withdrawals error:', error);
        next(error);
    }
};

/**
 * Update withdrawal
 */
const updateWithdrawal = async (req, res, next) => {
    try {
        const { id, withdrawalId } = req.params;
        const withdrawalData = req.body;

        const withdrawal = await loanService.updateWithdrawal(id, withdrawalId, withdrawalData);

        return sendSuccess(res, withdrawal, 'Withdrawal updated successfully');
    } catch (error) {
        logger.error('Update withdrawal error:', error);
        next(error);
    }
};

/**
 * Delete withdrawal
 */
const deleteWithdrawal = async (req, res, next) => {
    try {
        const { id, withdrawalId } = req.params;

        await loanService.deleteWithdrawal(id, withdrawalId);

        return sendSuccess(res, null, 'Withdrawal deleted successfully');
    } catch (error) {
        logger.error('Delete withdrawal error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}/repayments:
 *   post:
 *     summary: Add repayment to loan
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               date: { type: 'string', format: 'date' }
 *               amount: { type: 'number' }
 *     responses:
 *       201:
 *         description: Repayment added successfully
 */
const addRepayment = async (req, res, next) => {
    try {
        const { id } = req.params;
        const repaymentData = req.body;

        const repayment = await loanService.addRepayment(id, repaymentData);

        return sendSuccess(res, repayment, SUCCESS_MESSAGES.REPAYMENT_ADDED, HTTP_STATUS.CREATED);
    } catch (error) {
        logger.error('Add repayment error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}/repayments:
 *   get:
 *     summary: Get repayments for loan
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of repayments
 */
const getRepayments = async (req, res, next) => {
    try {
        const { id } = req.params;

        const loan = await loanService.getLoanById(id);

        return sendSuccess(res, loan.repayments, 'Repayments retrieved successfully');
    } catch (error) {
        logger.error('Get repayments error:', error);
        next(error);
    }
};

/**
 * Update repayment
 */
const updateRepayment = async (req, res, next) => {
    try {
        const { id, repaymentId } = req.params;
        const repaymentData = req.body;

        const repayment = await loanService.updateRepayment(id, repaymentId, repaymentData);

        return sendSuccess(res, repayment, 'Repayment updated successfully');
    } catch (error) {
        logger.error('Update repayment error:', error);
        next(error);
    }
};

/**
 * Delete repayment
 */
const deleteRepayment = async (req, res, next) => {
    try {
        const { id, repaymentId } = req.params;

        await loanService.deleteRepayment(id, repaymentId);

        return sendSuccess(res, null, 'Repayment deleted successfully');
    } catch (error) {
        logger.error('Delete repayment error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}/statement:
 *   get:
 *     summary: Generate loan statement
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Monthly loan statement
 */
const generateStatement = async (req, res, next) => {
    try {
        const { id } = req.params;

        const statement = await statementService.generateLoanStatement(id);

        return sendSuccess(res, statement, 'Statement generated successfully');
    } catch (error) {
        logger.error('Generate statement error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}/summary:
 *   get:
 *     summary: Get loan summary and projections
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Loan summary with year-wise breakdown
 */
const getLoanSummary = async (req, res, next) => {
    try {
        const { id } = req.params;

        const summary = await statementService.generateLoanSummary(id);

        return sendSuccess(res, summary, 'Loan summary retrieved successfully');
    } catch (error) {
        logger.error('Get loan summary error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}/overview:
 *   get:
 *     summary: Get complete loan overview (Statement + Summary)
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Complete overview for dashboard
 */
const getLoanOverview = async (req, res, next) => {
    try {
        const { id } = req.params;

        const overview = await statementService.generateLoanSummary(id);

        return sendSuccess(res, overview, 'Loan overview retrieved successfully');
    } catch (error) {
        logger.error('Get loan overview error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/reports/overview:
 *   get:
 *     summary: Get organization-wide overview
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: organizationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Organization overview with totals and loan details
 */
const getOrganizationOverview = async (req, res, next) => {
    try {
        const organizationId = req.query.organizationId;
        const userId = req.user.uid;

        if (!organizationId) {
            return sendError(res, 'Organization ID is required in query', HTTP_STATUS.BAD_REQUEST);
        }

        const overview = await statementService.generateOrganizationOverview(organizationId, userId);

        return sendSuccess(res, overview, 'Organization overview retrieved successfully');
    } catch (error) {
        logger.error('Get organization overview error:', error);
        next(error);
    }
};

/**
 * @swagger
 * /api/loans/{id}/yearly-summary:
 *   get:
 *     summary: Get simplified yearly summary (Total Repayment, Interest, Principal, Total O/s)
 *     tags: [Loans]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Simplified yearly summary broken down by financial year
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               additionalProperties:
 *                 type: object
 *                 properties:
 *                   totalRepayment: { type: 'number' }
 *                   interestRepayment: { type: 'number' }
 *                   principalRepayment: { type: 'number' }
 *                   totalOutstanding: { type: 'number' }
 */
const getLoanYearlySummary = async (req, res, next) => {
    try {
        const { id } = req.params;

        const summary = await statementService.getLoanYearlySummary(id);

        return sendSuccess(res, summary, 'Loan yearly summary retrieved successfully');
    } catch (error) {
        logger.error('Get loan yearly summary error:', error);
        next(error);
    }
};

module.exports = {
    getLoans,
    getLoanById,
    createLoan,
    updateLoan,
    deleteLoan,
    addWithdrawal,
    getWithdrawals,
    updateWithdrawal,
    deleteWithdrawal,
    addRepayment,
    getRepayments,
    updateRepayment,
    deleteRepayment,
    generateStatement,
    getLoanSummary,
    getLoanOverview,
    getOrganizationOverview,
    getLoanYearlySummary
};
