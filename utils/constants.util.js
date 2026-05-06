/**
 * Constants and Enums for Loan Management System
 */

// Loan Types with tenure limits
const LOAN_TYPES = {
  'Cash Credit': {
    code: 'Cash Credit',
    label: 'Cash Credit',
    minTenure: 1,
    maxTenure: 24,
    description: 'Up to 2 years'
  },
  'Term Loan': {
    code: 'Term Loan',
    label: 'Term Loan',
    minTenure: 1,
    maxTenure: 180,
    description: '1 to 15 years'
  },
  'WCDL': {
    code: 'WCDL',
    label: 'WCDL',
    minTenure: 1,
    maxTenure: 48,
    description: 'Working Capital Demand Loan (4 yr)'
  },
  'WCTL': {
    code: 'WCTL',
    label: 'WCTL',
    minTenure: 1,
    maxTenure: 48,
    description: 'Working Capital Term Loan (4 yr)'
  }
};

// Loan Status
const LOAN_STATUS = {
  ACTIVE: 'Active',
  CLOSED: 'Closed',
  PENDING: 'Pending',
  DEFAULTED: 'Defaulted'
};

// Repayment Frequency
const REPAYMENT_FREQUENCY = {
  MONTHLY: 'Monthly',
  QUARTERLY: 'Quarterly',
  HALF_YEARLY: 'Half-Yearly',
  YEARLY: 'Yearly',
  CUSTOM: 'Custom'
};

// User Roles
const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  VIEWER: 'viewer'
};

// HTTP Status Codes
const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
};

// Error Messages
const ERROR_MESSAGES = {
  // Authentication
  INVALID_CREDENTIALS: 'Invalid email or password',
  UNAUTHORIZED: 'Unauthorized access',
  TOKEN_EXPIRED: 'Token has expired',
  TOKEN_INVALID: 'Invalid token',

  // User
  USER_NOT_FOUND: 'User not found',
  USER_ALREADY_EXISTS: 'User already exists',

  // Organization
  ORGANIZATION_NOT_FOUND: 'Organization not found',
  NO_ORGANIZATION_ACCESS: 'You do not have access to this organization',

  // Loan
  LOAN_NOT_FOUND: 'Loan not found',
  INVALID_LOAN_TYPE: 'Invalid loan type',
  INVALID_TENURE: 'Tenure is invalid for the selected loan type',
  WITHDRAWAL_EXCEEDS_LIMIT: 'Total withdrawals exceed net loan amount',

  // General
  VALIDATION_ERROR: 'Validation error',
  INTERNAL_ERROR: 'Internal server error',
  REQUIRED_FIELD: 'This field is required'
};

// Success Messages
const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Login successful',
  SIGNUP_SUCCESS: 'Account created successfully',
  LOAN_CREATED: 'Loan created successfully',
  LOAN_UPDATED: 'Loan updated successfully',
  LOAN_DELETED: 'Loan deleted successfully',
  WITHDRAWAL_ADDED: 'Withdrawal added successfully',
  REPAYMENT_ADDED: 'Repayment added successfully'
};

// Firestore Collections
const COLLECTIONS = {
  USERS: 'users',
  ORGANIZATIONS: 'organizations',
  LOANS: 'loans'
};

module.exports = {
  LOAN_TYPES,
  LOAN_STATUS,
  REPAYMENT_FREQUENCY,
  USER_ROLES,
  HTTP_STATUS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  COLLECTIONS
};
