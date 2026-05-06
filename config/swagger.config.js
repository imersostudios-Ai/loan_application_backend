/**
 * Swagger Configuration for API Documentation
 */

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Loan Management System API',
            version: '1.0.0',
            description: 'Backend API for managing corporate loans with Firebase integration',
            contact: {
                name: 'API Support',
                email: 'support@loanmanagement.com'
            }
        },
        // servers: [
        //     {
        //         url: `http://localhost:${process.env.PORT || 3000}`,
        //         description: 'Development server'
        //     }
        // ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            },
            schemas: {
                User: {
                    type: 'object',
                    properties: {
                        uid: { type: 'string' },
                        email: { type: 'string' },
                        displayName: { type: 'string' },
                        organizationId: { type: 'string' },
                        role: { type: 'string', enum: ['admin', 'manager', 'viewer'] },
                        createdAt: { type: 'string', format: 'date-time' }
                    }
                },
                Organization: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        name: { type: 'string' },
                        description: { type: 'string' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' }
                    }
                },
                Loan: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        organizationId: { type: 'string' },
                        loanName: { type: 'string' },
                        bankName: { type: 'string' },
                        loanCategory: { type: 'string' },
                        facilityType: {
                            type: 'string',
                            enum: ['Cash Credit', 'Term Loan', 'WCDL', 'WCTL']
                        },
                        totalLoanRequirement: { type: 'number' },
                        lcNeeded: { type: 'boolean' },
                        lcAmount: { type: 'number' },
                        lcMaturityDate: { type: 'string', format: 'date' },
                        netTermLoanComponent: { type: 'number' },
                        roi: { type: 'number', description: 'Rate of Interest (%)' },
                        tenure: { type: 'number', description: 'Tenure in months' },
                        startDate: { type: 'string', format: 'date' },
                        moratoriumPeriod: { type: 'number', description: 'Moratorium period in months' },
                        processingFees: { type: 'number' },
                        grossRepaymentPeriod: { type: 'number' },
                        monitorLoanPeriod: { type: 'number' },
                        repaymentFrequency: {
                            type: 'string',
                            enum: ['Monthly', 'Quarterly', 'Half-Yearly', 'Yearly', 'Custom']
                        },
                        status: {
                            type: 'string',
                            enum: ['Active', 'Closed', 'Pending', 'Defaulted']
                        },
                        withdrawals: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    date: { type: 'string', format: 'date' },
                                    amount: { type: 'number' },
                                    isLC: { type: 'boolean' }
                                }
                            }
                        },
                        repayments: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    id: { type: 'string' },
                                    date: { type: 'string', format: 'date' },
                                    amount: { type: 'number' }
                                }
                            }
                        },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' }
                    }
                },
                Error: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        message: { type: 'string' },
                        errors: { type: 'object' }
                    }
                }
            }
        },
        security: [
            {
                bearerAuth: []
            }
        ]
    },
    apis: ['./routes/*.js', './controllers/*.js']
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
