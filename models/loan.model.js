/**
 * Loan Model Schema Definition
 */

const { LOAN_STATUS, REPAYMENT_FREQUENCY } = require('../utils/constants.util');

/**
 * Loan Schema
 */
class LoanModel {
    constructor(data) {
        this.id = data.id || null;
        this.organizationId = data.organizationId || '';
        this.userId = data.userId || '';
        this.loanName = data.loanName || '';
        this.bankName = data.bankName || '';
        this.loanCategory = data.loanCategory || '';
        this.facilityType = data.facilityType || 'Term Loan';
        this.totalLoanRequirement = data.totalLoanRequirement || 0;
        this.lcNeeded = data.lcNeeded || false;
        this.lcAmount = data.lcAmount || 0;
        this.lcMaturityDate = data.lcMaturityDate || null;
        this.netTermLoanComponent = data.netTermLoanComponent || 0;
        this.roi = data.roi || 0; // Rate of Interest (%)
        this.tenure = data.tenure || 0; // in months
        this.startDate = data.startDate || new Date().toISOString().split('T')[0];
        this.moratoriumPeriod = data.moratoriumPeriod || 0; // in months
        this.processingFees = data.processingFees || 0;
        this.grossRepaymentPeriod = data.grossRepaymentPeriod || 0;
        this.monitorLoanPeriod = data.monitorLoanPeriod || 0;
        this.repaymentFrequency = data.repaymentFrequency || REPAYMENT_FREQUENCY.MONTHLY;
        this.status = data.status || LOAN_STATUS.ACTIVE;

        // Withdrawal schedule
        this.withdrawals = data.withdrawals || [];

        // Repayment schedule
        this.repayments = data.repayments || [];

        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    /**
     * Convert to plain object for Firestore
     */
    toFirestore() {
        return {
            organizationId: this.organizationId,
            userId: this.userId,
            loanName: this.loanName,
            bankName: this.bankName,
            loanCategory: this.loanCategory,
            facilityType: this.facilityType,
            totalLoanRequirement: parseFloat(this.totalLoanRequirement),
            lcNeeded: this.lcNeeded,
            lcAmount: parseFloat(this.lcAmount),
            lcMaturityDate: this.lcMaturityDate,
            netTermLoanComponent: parseFloat(this.netTermLoanComponent),
            roi: parseFloat(this.roi),
            tenure: parseInt(this.tenure),
            startDate: this.startDate,
            moratoriumPeriod: parseInt(this.moratoriumPeriod),
            processingFees: parseFloat(this.processingFees),
            grossRepaymentPeriod: parseFloat(this.grossRepaymentPeriod),
            monitorLoanPeriod: parseFloat(this.monitorLoanPeriod),
            repaymentFrequency: this.repaymentFrequency,
            status: this.status,
            withdrawals: this.withdrawals,
            repayments: this.repayments,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }

    /**
     * Create from Firestore document
     */
    static fromFirestore(doc) {
        const data = doc.data();
        return new LoanModel({
            id: doc.id,
            ...data
        });
    }
}

module.exports = LoanModel;
