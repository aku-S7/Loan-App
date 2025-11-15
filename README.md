# Digital Loan Management System

A full-stack loan management system built with Node.js, Express, MongoDB, and React. This system allows customers to apply for loans, automatically calculates eligibility scores, and enables loan officers to review, approve, or reject applications.

## Features

- **User Authentication**: JWT-based authentication with role-based access control (Customer/Officer)
- **Loan Application**: Customers can apply for loans with automatic eligibility scoring
- **Eligibility Calculation**: Automatic scoring based on credit score and income using normalization
- **Loan Review**: Officers can review pending applications and approve/reject them
- **Real-time Status Tracking**: Customers can track their loan application status

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- bcryptjs for password hashing

### Frontend
- React 18
- React Router DOM
- Axios for API calls
- React Toastify for notifications

## Project Structure

```
Loan app/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Customer.js
│   │   ├── LoanOfficer.js
│   │   └── LoanApplication.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── loans.js
│   │   └── officers.js
│   ├── middleware/
│   │   └── auth.js
│   ├── services/
│   │   └── loanService.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── App.js
│   └── package.json
└── README.md
```

## Database Schema

### User
- `name`: String (required)
- `email`: String (required, unique)
- `passwordHash`: String (required)
- `role`: Enum ['CUSTOMER', 'OFFICER'] (required)
- `timestamps`: createdAt, updatedAt

### Customer
- `userId`: ObjectId (ref: User, required, unique)
- `income`: Number
- `creditScore`: Number (300-850)
- `timestamps`: createdAt, updatedAt

### LoanOfficer
- `userId`: ObjectId (ref: User, required, unique)
- `branch`: String
- `timestamps`: createdAt, updatedAt

### LoanApplication
- `customerId`: ObjectId (ref: Customer, required)
- `officerId`: ObjectId (ref: LoanOfficer)
- `amountRequested`: Number (required)
- `tenureMonths`: Number (required)
- `interestRate`: Number
- `status`: Enum ['PENDING', 'APPROVED', 'REJECTED'] (default: 'PENDING')
- `eligibilityScore`: Number (0-1)
- `timestamps`: createdAt, updatedAt

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the backend directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/loan_management
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

4. Start MongoDB (if running locally):
```bash
# On Windows
mongod

# On macOS/Linux
sudo systemctl start mongod
# or
brew services start mongodb-community
```

5. Start the backend server:
```bash
npm start
# or for development with auto-reload
npm run dev
```

The backend server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## API Documentation

### Authentication Endpoints

#### POST /auth/register
Register a new user (Customer or Officer)

**Request Body:**
```json
{
  "name": "Ravi Kumar",
  "email": "ravi@example.com",
  "password": "P@ssw0rd",
  "role": "CUSTOMER"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "userId": "<ObjectId>"
}
```

#### POST /auth/login
Login and receive JWT token

**Request Body:**
```json
{
  "email": "ravi@example.com",
  "password": "P@ssw0rd"
}
```

**Response:**
```json
{
  "token": "<jwt>",
  "userId": "<ObjectId>",
  "role": "CUSTOMER"
}
```

#### GET /auth/me
Get current logged-in user (requires JWT)

**Headers:**
```
Authorization: Bearer <token>
```

### Loan Endpoints

#### POST /loans/apply
Create a new loan application (requires CUSTOMER role)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "amountRequested": 500000,
  "tenureMonths": 24
}
```

**Response:**
```json
{
  "loanId": "<ObjectId>",
  "message": "Loan application submitted."
}
```

#### GET /loans/:id/status
Get loan status and eligibility score

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "status": "APPROVED",
  "eligibilityScore": 0.82
}
```

#### GET /loans
Get all loans (customers see their own, officers see all)

**Headers:**
```
Authorization: Bearer <token>
```

### Officer Endpoints

#### GET /officer/loans/pending
Get all pending loan applications (requires OFFICER role)

**Headers:**
```
Authorization: Bearer <token>
```

#### POST /officer/loans/:id/review
Approve or reject a loan application (requires OFFICER role)

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "action": "APPROVE",
  "reviewNotes": "Application approved based on eligibility score"
}
```

or

```json
{
  "action": "REJECT",
  "reviewNotes": "Credit score below threshold"
}
```

## Loan Eligibility Calculation

The system uses a normalization-based approach to calculate eligibility scores:

1. **Credit Score Normalization**: Normalized to 0-1 scale (range: 300-850)
2. **Income Normalization**: Normalized to 0-1 scale (max: 500,000/month)
3. **Eligibility Score**: `(0.6 * creditScoreNorm) + (0.4 * incomeNorm)`
4. **Threshold Determination**:
   - Base threshold: 0.5
   - Amount > 500,000: threshold = 0.7
   - Amount > 200,000: threshold = 0.6
5. **Auto-Status**: If score ≥ threshold → APPROVED, else → REJECTED

## Seed Data (Optional)

You can create test users and data manually through the registration endpoint or using MongoDB scripts.

### Example: Create a Customer
```bash
POST /auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "CUSTOMER"
}
```

### Example: Create an Officer
```bash
POST /auth/register
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "role": "OFFICER",
  "branch": "Main Branch"
}
```

## Environment Variables

### Backend (.env)
- `PORT`: Server port (default: 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT signing
- `JWT_EXPIRE`: JWT expiration time (default: 7d)
- `NODE_ENV`: Environment (development/production)

## Running the Application

1. **Start MongoDB** (if using local installation)
2. **Start Backend**: `cd backend && npm start`
3. **Start Frontend**: `cd frontend && npm start`
4. **Access Application**: Open `http://localhost:3000` in your browser

## Development Notes

- The frontend proxy is configured to forward API requests to `http://localhost:5000`
- JWT tokens are stored in localStorage
- All protected routes require a valid JWT token in the Authorization header
- Role-based access control ensures customers can only access customer routes and officers can only access officer routes

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check the connection string in `.env`
- Verify MongoDB is accessible on the specified port

### JWT Authentication Issues
- Ensure JWT_SECRET is set in `.env`
- Check token expiration
- Verify Authorization header format: `Bearer <token>`

### CORS Issues
- Backend CORS is configured to allow requests from `http://localhost:3000`
- Adjust CORS settings in `server.js` if needed

## License

This project is for educational purposes.

