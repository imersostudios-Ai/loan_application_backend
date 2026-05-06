# Loan Management System - Backend

A comprehensive Node.js backend for managing corporate loans with Firebase integration, authentication, and complete loan lifecycle management.

## Features

- 🔐 **Authentication**: Sign up and sign in with Firebase Authentication
- 🏢 **Organization Management**: Multi-organization support with user-organization mapping
- 💰 **Loan Management**: Full CRUD operations for loans with multiple facility types
- 📊 **Withdrawal Planning**: Schedule and track loan withdrawals with validation
- 💳 **Repayment Planning**: Manage custom repayment schedules
- 📈 **Statement Generation**: Automated monthly statements with interest calculations
- 📝 **Swagger Documentation**: Interactive API documentation
- ✅ **Validation**: Comprehensive request validation with express-validator

## Supported Loan Types

1. **Cash Credit** - Up to 2 years (24 months)
2. **Term Loan** - 1 to 15 years (12-180 months)
3. **WDCL** - 4 years demand loan (up to 48 months)
4. **WTCL** - 4 years term loan (up to 48 months)

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: Firebase Firestore
- **Authentication**: Firebase Authentication
- **Documentation**: Swagger/OpenAPI 3.0
- **Validation**: express-validator

### 🐳 Docker Setup

#### Run with Docker Compose
```bash
docker-compose up -d
```

#### Build Image Manually
```bash
docker build -t loan-management-backend .
```

---

## Project Structure

```
loan-management/
├── config/
│   ├── firebase.config.js       # Firebase initialization
│   └── swagger.config.js        # Swagger/OpenAPI configuration
├── controllers/
│   ├── auth.controller.js       # Authentication endpoints
│   ├── organization.controller.js
│   └── loan.controller.js       # Loan CRUD + withdrawals/repayments
├── middleware/
│   ├── auth.middleware.js       # JWT token verification
│   ├── organization.middleware.js
│   ├── validation.middleware.js # Request validation rules
│   └── error.middleware.js      # Global error handling
├── models/
│   ├── user.model.js
│   ├── organization.model.js
│   └── loan.model.js
├── routes/
│   ├── auth.routes.js
│   ├── organization.routes.js
│   ├── loan.routes.js
│   └── index.js                 # Route aggregator
├── services/
│   ├── auth.service.js          # Business logic for auth
│   ├── organization.service.js
│   ├── loan.service.js          # Loan CRUD + withdrawals/repayments
│   └── statement.service.js     # Statement generation & calculations
├── utils/
│   ├── constants.util.js        # Enums and constants
│   ├── response.util.js         # Standardized responses
│   ├── validation.util.js       # Custom validators
│   ├── calculation.util.js      # Financial calculations
│   └── logger.util.js           # Logging utility
├── .env.example                 # Environment variables template
├── .gitignore
├── package.json
└── server.js                    # Main entry point
```

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Go to Project Settings > Service Accounts
4. Click "Generate New Private Key"
5. Save the JSON file as `config/firebase-service-account.json`

### 3. Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
PORT=3000
NODE_ENV=development
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
FIREBASE_DATABASE_URL=https://your-project-id.firebaseio.com
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
API_VERSION=v1
```

### 4. Start the Server

Development mode (with auto-reload):
```bash
npm run dev
```

Production mode:
```bash
npm start
```

The server will start on `http://localhost:3001`

### 📍 Access Points

- **Swagger Documentation**: `http://localhost:3001/api-docs`
- **Health Check**: `http://localhost:3001/api/health`

### 🐳 Docker Support

You can now run the entire application using Docker:

```bash
# Build and start the container
docker-compose up --build
```

The application will be available at `http://localhost:3001`.

---

### 5. Access API Documentation

Open your browser and navigate to:
```
http://localhost:3000/api-docs
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/signin` - Sign in and get token

### Organizations

- `GET /api/organizations` - Get all organizations
- `GET /api/organizations/:id` - Get organization by ID
- `POST /api/organizations/select/:id` - Select organization for user

### Loans

- `GET /api/loans` - Get all loans for organization
- `POST /api/loans` - Create new loan
- `GET /api/loans/:id` - Get loan by ID
- `PUT /api/loans/:id` - Update loan
- `DELETE /api/loans/:id` - Delete loan

### Withdrawals

- `POST /api/loans/:id/withdrawals` - Add withdrawal
- `GET /api/loans/:id/withdrawals` - Get all withdrawals
- `PUT /api/loans/:id/withdrawals/:withdrawalId` - Update withdrawal
- `DELETE /api/loans/:id/withdrawals/:withdrawalId` - Delete withdrawal

### Repayments

- `POST /api/loans/:id/repayments` - Add repayment
- `GET /api/loans/:id/repayments` - Get all repayments
- `PUT /api/loans/:id/repayments/:repaymentId` - Update repayment
- `DELETE /api/loans/:id/repayments/:repaymentId` - Delete repayment

### Statements

- `GET /api/loans/:id/statement` - Generate monthly loan statement
- `GET /api/loans/:id/summary` - Get loan summary with projections

## Usage Example

### 1. Create Account

```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "displayName": "John Doe"
  }'
```

### 2. Sign In

```bash
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### 3. Create Loan

```bash
curl -X POST http://localhost:3000/api/loans \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "loanName": "Project Financing",
    "bankName": "HDFC Bank",
    "facilityType": "TERM_LOAN",
    "totalLoanRequirement": 5000000,
    "lcNeeded": false,
    "lcAmount": 0,
    "netTermLoanComponent": 5000000,
    "roi": 10,
    "tenure": 60,
    "startDate": "2026-01-20",
    "moratoriumPeriod": 6,
    "repaymentFrequency": "Monthly",
    "status": "Active"
  }'
```

### 4. Add Withdrawal

```bash
curl -X POST http://localhost:3000/api/loans/LOAN_ID/withdrawals \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "date": "2026-01-20",
    "amount": 2000000
  }'
```

### 5. Generate Statement

```bash
curl -X GET http://localhost:3000/api/loans/LOAN_ID/statement \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## Statement Calculation Logic

The statement service calculates monthly loan statements with the following logic:

1. **Opening Balance**: Previous month's closing balance
2. **Withdrawal**: Sum of withdrawals for the month
3. **Interest**: Calculated as `(Opening Balance × ROI) / 12`
4. **Repayment**: Sum of repayments for the month
5. **Closing Balance**: `Opening + Withdrawal + Interest - Repayment`

The summary includes:
- Total interest over loan tenure
- Total repayments
- Closing outstanding balance
- Year-wise breakdown (by financial year)
- Liability analysis (current vs long-term)

## Firebase Collections

The system uses the following Firestore collections:

- `users` - User accounts and profiles
- `organizations` - Organization details
- `loans` - Loan records with embedded withdrawals and repayments

## Security

- All API endpoints (except auth) require JWT authentication
- Firebase Admin SDK for secure server-side operations
- Input validation on all endpoints
- Organization-based access control

## Development

To add new features:

1. Add constants to `utils/constants.util.js`
2. Create/update models in `models/`
3. Add business logic to `services/`
4. Create controller methods in `controllers/`
5. Define routes in `routes/`
6. Add validation rules in `middleware/validation.middleware.js`

## License

ISC
