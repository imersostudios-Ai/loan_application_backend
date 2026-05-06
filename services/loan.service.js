/**
 * Loan Service
 */

const { getFirestore } = require('../config/firebase.config');
const { COLLECTIONS, ERROR_MESSAGES } = require('../utils/constants.util');
const { validateWithdrawalTotal } = require('../utils/validation.util');
const LoanModel = require('../models/loan.model');
const logger = require('../utils/logger.util');
const { v4: uuidv4 } = require('uuid');

/**
 * Get all loans for an organization (and optionally a specific user)
 */
const getLoansByOrganization = async (organizationId, filters = {}, userId) => {
    try {
        const db = getFirestore();
        // fillter orgnaizaiton and userID
        let query = db.collection(COLLECTIONS.LOANS)
            .where('organizationId', '==', organizationId)
            .where('userId', '==', userId);

        // Apply filters
        if (filters.status) {
            query = query.where('status', '==', filters.status);
        }

        if (filters.facilityType) {
            query = query.where('facilityType', '==', filters.facilityType);
        }

        if (filters.bankName) {
            query = query.where('bankName', '==', filters.bankName);
        }

        // Apply sorting
        if (filters.sortByAmount !== undefined) {
            const direction = filters.sortByAmount === 'true' || filters.sortByAmount === true ? 'asc' : 'desc';
            query = query.orderBy('totalLoanRequirement', direction);
        }

        const snapshot = await query.get();
        const loans = [];
        // refactor the field whichare needed
        snapshot.forEach(doc => {
            loans.push({
                id: doc.id,
                loanId: doc.data().loanId,
                loanName: doc.data().loanName,
                bankName: doc.data().bankName,
                loanCategory: doc.data().loanCategory,
                facilityType: doc.data().facilityType,
                status: doc.data().status,
                totalLoanAmount: doc.data().totalLoanRequirement,
                netTermLoanComponent: doc.data().netTermLoanComponent,
                tenure: doc.data().tenure,
                roi: doc.data().roi,
                startDate: doc.data().startDate,
            });
        });

        return loans;
    } catch (error) {
        logger.error('Error getting loans:', error);
        throw error;
    }
};

/**
 * Get loan by ID
 */
const getLoanById = async (id) => {
    try {
        const db = getFirestore();
        const doc = await db.collection(COLLECTIONS.LOANS).doc(id).get();

        if (!doc.exists) {
            throw new Error(ERROR_MESSAGES.LOAN_NOT_FOUND);
        }

        return LoanModel.fromFirestore(doc);
    } catch (error) {
        logger.error('Error getting loan:', error);
        throw error;
    }
};

/**
 * Create a new loan
 */
const createLoan = async (loanData) => {
    try {
        const db = getFirestore();

        const loan = new LoanModel(loanData);
        const docRef = await db.collection(COLLECTIONS.LOANS).add(loan.toFirestore());

        logger.info(`Loan created: ${docRef.id}`);

        return {
            id: docRef.id,
            ...loan.toFirestore()
        };
    } catch (error) {
        logger.error('Error creating loan:', error);
        throw error;
    }
};

/**
 * Update loan
 */
const updateLoan = async (id, updates) => {
    try {
        const db = getFirestore();

        const updateData = {
            ...updates,
            updatedAt: new Date().toISOString()
        };

        // Remove undefined values
        Object.keys(updateData).forEach(key => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        });

        await db.collection(COLLECTIONS.LOANS).doc(id).update(updateData);

        logger.info(`Loan updated: ${id}`);

        return await getLoanById(id);
    } catch (error) {
        logger.error('Error updating loan:', error);
        throw error;
    }
};

/**
 * Delete loan
 */
const deleteLoan = async (id) => {
    try {
        const db = getFirestore();
        await db.collection(COLLECTIONS.LOANS).doc(id).delete();

        logger.info(`Loan deleted: ${id}`);

        return true;
    } catch (error) {
        logger.error('Error deleting loan:', error);
        throw error;
    }
};

/**
 * Add withdrawal to loan
 */
const addWithdrawal = async (loanId, withdrawalData) => {
    try {
        const loan = await getLoanById(loanId);

        const withdrawal = {
            id: uuidv4(),
            date: withdrawalData.date,
            amount: parseFloat(withdrawalData.amount),
            isLC: !!withdrawalData.isLC
        };

        const updatedWithdrawals = [...loan.withdrawals, withdrawal];

        // Validate total withdrawals
        const validation = validateWithdrawalTotal(updatedWithdrawals, loan.netTermLoanComponent);

        if (!validation.isValid) {
            throw new Error(validation.message);
        }

        await updateLoan(loanId, { withdrawals: updatedWithdrawals });

        logger.info(`Withdrawal added to loan ${loanId}`);

        return withdrawal;
    } catch (error) {
        logger.error('Error adding withdrawal:', error);
        throw error;
    }
};

/**
 * Update withdrawal
 */
const updateWithdrawal = async (loanId, withdrawalId, withdrawalData) => {
    try {
        const loan = await getLoanById(loanId);

        const withdrawalIndex = loan.withdrawals.findIndex(w => w.id === withdrawalId);

        if (withdrawalIndex === -1) {
            throw new Error('Withdrawal not found');
        }

        loan.withdrawals[withdrawalIndex] = {
            ...loan.withdrawals[withdrawalIndex],
            ...withdrawalData,
            amount: parseFloat(withdrawalData.amount),
            isLC: withdrawalData.isLC !== undefined ? !!withdrawalData.isLC : loan.withdrawals[withdrawalIndex].isLC
        };

        // Validate total withdrawals
        const validation = validateWithdrawalTotal(loan.withdrawals, loan.netTermLoanComponent);

        if (!validation.isValid) {
            throw new Error(validation.message);
        }

        await updateLoan(loanId, { withdrawals: loan.withdrawals });

        logger.info(`Withdrawal ${withdrawalId} updated in loan ${loanId}`);

        return loan.withdrawals[withdrawalIndex];
    } catch (error) {
        logger.error('Error updating withdrawal:', error);
        throw error;
    }
};

/**
 * Delete withdrawal
 */
const deleteWithdrawal = async (loanId, withdrawalId) => {
    try {
        const loan = await getLoanById(loanId);

        const updatedWithdrawals = loan.withdrawals.filter(w => w.id !== withdrawalId);

        await updateLoan(loanId, { withdrawals: updatedWithdrawals });

        logger.info(`Withdrawal ${withdrawalId} deleted from loan ${loanId}`);

        return true;
    } catch (error) {
        logger.error('Error deleting withdrawal:', error);
        throw error;
    }
};

/**
 * Add repayment to loan
 */
const addRepayment = async (loanId, repaymentData) => {
    try {
        const loan = await getLoanById(loanId);

        const repayment = {
            id: uuidv4(),
            date: repaymentData.date,
            amount: parseFloat(repaymentData.amount)
        };

        const updatedRepayments = [...loan.repayments, repayment];

        await updateLoan(loanId, { repayments: updatedRepayments });

        logger.info(`Repayment added to loan ${loanId}`);

        return repayment;
    } catch (error) {
        logger.error('Error adding repayment:', error);
        throw error;
    }
};

/**
 * Update repayment
 */
const updateRepayment = async (loanId, repaymentId, repaymentData) => {
    try {
        const loan = await getLoanById(loanId);

        const repaymentIndex = loan.repayments.findIndex(r => r.id === repaymentId);

        if (repaymentIndex === -1) {
            throw new Error('Repayment not found');
        }

        loan.repayments[repaymentIndex] = {
            ...loan.repayments[repaymentIndex],
            ...repaymentData,
            amount: parseFloat(repaymentData.amount)
        };

        await updateLoan(loanId, { repayments: loan.repayments });

        logger.info(`Repayment ${repaymentId} updated in loan ${loanId}`);

        return loan.repayments[repaymentIndex];
    } catch (error) {
        logger.error('Error updating repayment:', error);
        throw error;
    }
};

/**
 * Delete repayment
 */
const deleteRepayment = async (loanId, repaymentId) => {
    try {
        const loan = await getLoanById(loanId);

        const updatedRepayments = loan.repayments.filter(r => r.id !== repaymentId);

        await updateLoan(loanId, { repayments: updatedRepayments });

        logger.info(`Repayment ${repaymentId} deleted from loan ${loanId}`);

        return true;
    } catch (error) {
        logger.error('Error deleting repayment:', error);
        throw error;
    }
};

module.exports = {
    getLoansByOrganization,
    getLoanById,
    createLoan,
    updateLoan,
    deleteLoan,
    addWithdrawal,
    updateWithdrawal,
    deleteWithdrawal,
    addRepayment,
    updateRepayment,
    deleteRepayment
};
