# Quick Start Guide - Loan Management Backend

## Setup Complete!

Your loan management backend is configured and ready to run!

### Firebase Configuration
- Service account file: `loan-tracking-a46ac-firebase.json`
- Project ID: `loan-tracking-a46ac`
- Environment variables configured

### Server Configuration
- **Port**: 3001 (changed from 3000 to avoid conflicts)
- **Environment**: Development
- **Node.js**: v20.18.3

## How to Start the Server

### Option 1: Development Mode (Recommended)
```bash
npm run dev
```
This uses nodemon for auto-restart on file changes.

### Option 2: Production Mode
```bash
npm start
```

## Access Points

Once the server is running, you can access:

### 1. **API Documentation (Swagger UI)**
```
http://localhost:3001/api-docs
```
Interactive API documentation where you can test all endpoints.

### 2. **API Base URL**
```
http://localhost:3001/api
```

### 3. **Health Check**
```
http://localhost:3001/api/health
```

##  API Endpoints Quick Reference

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/signin` - Login

### Organizations
- `GET /api/organizations` - List organizations
- `POST /api/organizations/select/:id` - Select organization

### Loans
- `GET /api/loans` - Get all loans
- `POST /api/loans` - Create loan
- `GET /api/loans/:id` - Get loan details
- `PUT /api/loans/:id` - Update loan
- `DELETE /api/loans/:id` - Delete loan

### Withdrawals
- `POST /api/loans/:id/withdrawals` - Add withdrawal
- `GET /api/loans/:id/withdrawals` - Get withdrawals

### Repayments
- `POST /api/loans/:id/repayments` - Add repayment
- `GET /api/loans/:id/repayments` - Get repayments

### Statements
- `GET /api/loans/:id/statement` - Generate statement
- `GET /api/loans/:id/summary` - Get summary

## Testing the API

### 1. Create an Account
```bash
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123",
    "displayName": "Admin User"
  }'
```

### 2. Sign In
```bash
curl -X POST http://localhost:3001/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### 3. Create a Loan (with token)
```bash
curl -X POST http://localhost:3001/api/loans \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "loanName": "Working Capital",
    "bankName": "HDFC Bank",
    "facilityType": "CASH_CREDIT",
    "totalLoanRequirement": 5000000,
    "netTermLoanComponent": 5000000,
    "roi": 10,
    "tenure": 24,
    "startDate": "2026-01-20",
    "moratoriumPeriod": 3,
    "repaymentFrequency": "Monthly",
    "status": "Active"
  }'
```

## Troubleshooting

### Port Already in Use
If you see `EADDRINUSE` error:
1. Stop all running npm processes
2. Change PORT in `.env` file
3. Restart the server

### Firebase Connection Issues
- Verify `loan-tracking-firebase.json` exists
- Check `.env` has correct `FIREBASE_SERVICE_ACCOUNT_PATH`
- Ensure Firebase project is active

### Module Not Found
```bash
npm install
```

## Next Steps

1. **Open Swagger UI**: Navigate to `http://localhost:3001/api-docs`
2. **Create Test Data**: Use Swagger to create organizations and loans
3. **Test Statements**: Add withdrawals/repayments and generate statements
4. **Integrate Frontend**: Connect your frontend application

## You're All Set!

Your loan management backend is fully functional with:
- Firebase Authentication
- Organization Management
- Loan CRUD Operations
- Withdrawal & Repayment Planning
- Automated Statement Generation
- Complete API Documentation
