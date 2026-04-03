# Finance Backend API

A clean, production-ready REST API backend for a finance dashboard system with role-based access control, financial record management, and analytics.

## Overview

This backend provides:
- **User Management**: Create and manage users with role-based access
- **Financial Records**: CRUD operations for income/expense transactions
- **Dashboard Analytics**: Aggregated financial data and insights
- **Access Control**: Role-based permissions (Viewer, Analyst, Admin)
- **Data Validation**: Comprehensive input validation and error handling

## Architecture

```
backend/
├── src/
│   ├── database/
│   │   ├── connection.js      # SQLite connection
│   │   └── init.js            # Database initialization
│   ├── middleware/
│   │   ├── auth.js            # Authentication & Authorization
│   │   └── validation.js      # Input validation
│   ├── services/
│   │   ├── userService.js     # User business logic
│   │   └── recordService.js   # Financial records logic
│   ├── routes/
│   │   ├── users.js           # User endpoints
│   │   ├── records.js         # Records endpoints
│   │   └── dashboard.js       # Analytics endpoints
│   └── index.js               # Server entry point
├── data/                      # Database storage (created on init)
├── .env                       # Environment variables
├── .gitignore
├── package.json
└── README.md
```

## Setup Instructions

### 1. Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### 2. Installation

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install
```

### 3. Initialize Database

```bash
npm run init-db
```

This creates the SQLite database with sample data:
- **Users**: admin (id: 1), analyst (id: 2), viewer (id: 3)
- **Sample Records**: Financial transactions for testing

### 4. Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server runs on: `http://localhost:3001`

## Configuration

Edit `.env` to configure:
```
PORT=3001
NODE_ENV=development
DATABASE_PATH=./data/finance.db
```

## API Documentation

### Authentication

All endpoints (except `/` and `/health`) require authentication via headers:

```http
x-user-id: 1
x-user-role: admin
```

**Available Roles:**
- `viewer` - Read-only access to own records
- `analyst` - Create/update own records, read access
- `admin` - Full access to all operations

---

## Endpoints

### Health & Info

#### Health Check
```http
GET /health
```
Returns server status.

#### API Info
```http
GET /
```
Returns API endpoints and authentication details.

---

### Users Management

#### List All Users (Admin Only)
```http
GET /api/users
Headers:
  x-user-id: 1
  x-user-role: admin
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "username": "admin_user",
      "email": "admin@finance.com",
      "role": "admin",
      "status": "active",
      "created_at": "2024-01-15T10:00:00Z"
    }
  ]
}
```

#### Get Current User Profile
```http
GET /api/users/profile/me
Headers:
  x-user-id: 1
  x-user-role: analyst
```

#### Get User by ID
```http
GET /api/users/:id
Headers:
  x-user-id: 1
  x-user-role: analyst
```
Users can access their own profile. Admins can access any user.

#### Create User (Admin Only)
```http
POST /api/users
Headers:
  x-user-id: 1
  x-user-role: admin
Content-Type: application/json

{
  "username": "newuser",
  "email": "newuser@finance.com",
  "password": "securepass123",
  "role": "analyst",
  "status": "active"
}
```

#### Update User
```http
PUT /api/users/:id
Headers:
  x-user-id: 1
  x-user-role: admin
Content-Type: application/json

{
  "username": "updatedname",
  "role": "viewer",
  "status": "active"
}
```

#### Delete User (Admin Only)
```http
DELETE /api/users/:id
Headers:
  x-user-id: 1
  x-user-role: admin
```

---

### Financial Records

#### List Records
```http
GET /api/records?type=income&category=salary&startDate=2024-01-01&endDate=2024-01-31&limit=50&offset=0
Headers:
  x-user-id: 2
  x-user-role: analyst
```

**Query Parameters:**
- `type` - Filter by 'income' or 'expense'
- `category` - Filter by category
- `startDate` - Format: YYYY-MM-DD
- `endDate` - Format: YYYY-MM-DD
- `limit` - Default: 50, Max: 100
- `offset` - Pagination offset, default: 0
- `userId` - Admin only, filter by user

Response:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "user_id": 2,
      "amount": 5000,
      "type": "income",
      "category": "salary",
      "description": "Monthly salary",
      "transaction_date": "2024-01-15",
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": {
    "limit": 50,
    "offset": 0
  }
}
```

#### Get Single Record
```http
GET /api/records/:id
Headers:
  x-user-id: 2
  x-user-role: analyst
```

#### Create Record (Analyst/Admin)
```http
POST /api/records
Headers:
  x-user-id: 2
  x-user-role: analyst
Content-Type: application/json

{
  "amount": 2500,
  "type": "income",
  "category": "freelance",
  "description": "Project payment",
  "transaction_date": "2024-01-20"
}
```

**Analysts** create records for themselves. **Admins** can create for any user:
```json
{
  "userId": 2,
  "amount": 2500,
  "type": "income",
  "category": "freelance",
  "description": "Project payment",
  "transaction_date": "2024-01-20"
}
```

#### Update Record (Analyst/Admin)
```http
PUT /api/records/:id
Headers:
  x-user-id: 2
  x-user-role: analyst
Content-Type: application/json

{
  "amount": 3000,
  "category": "consulting",
  "description": "Updated description"
}
```

#### Delete Record (Analyst/Admin)
```http
DELETE /api/records/:id
Headers:
  x-user-id: 2
  x-user-role: analyst
```

---

### Dashboard Analytics

#### Summary
```http
GET /api/dashboard/summary
Headers:
  x-user-id: 2
  x-user-role: analyst
```

Response:
```json
{
  "success": true,
  "data": {
    "userId": 2,
    "totalIncome": 5000,
    "totalExpenses": 1500,
    "netBalance": 3500,
    "totalRecords": 5
  }
}
```

#### Category Breakdown
```http
GET /api/dashboard/breakdown/category?type=income
Headers:
  x-user-id: 2
  x-user-role: analyst
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "category": "salary",
      "type": "income",
      "record_count": 1,
      "total_amount": 5000
    },
    {
      "category": "freelance",
      "type": "income",
      "record_count": 2,
      "total_amount": 2500
    }
  ],
  "filters": {
    "userId": 2,
    "type": "income"
  }
}
```

#### Monthly Trends
```http
GET /api/dashboard/trends/monthly
Headers:
  x-user-id: 2
  x-user-role: analyst
```

Response:
```json
{
  "success": true,
  "data": [
    {
      "month": "2024-01",
      "type": "income",
      "total_amount": 7500,
      "record_count": 3
    },
    {
      "month": "2024-01",
      "type": "expense",
      "total_amount": 1500,
      "record_count": 2
    }
  ],
  "userId": 2
}
```

#### Full Dashboard Overview
```http
GET /api/dashboard/overview
Headers:
  x-user-id: 2
  x-user-role: analyst
```

Returns summary, category breakdown, monthly trends, and recent activity in one request.

---

## Access Control Summary

| Action | Viewer | Analyst | Admin |
|--------|--------|---------|-------|
| View own records | ✅ | ✅ | ✅ |
| View all records | ❌ | ❌ | ✅ |
| Create records | ❌ | ✅ (own) | ✅ |
| Update records | ❌ | ✅ (own) | ✅ |
| Delete records | ❌ | ✅ (own) | ✅ |
| View analytics | ✅ (own) | ✅ (own) | ✅ |
| Manage users | ❌ | ❌ | ✅ |

---

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "message": "User-friendly error message",
  "code": "ERROR_CODE",
  "errors": ["Detailed error 1", "Detailed error 2"]
}
```

**Common Error Codes:**
- `AUTH_REQUIRED` - Missing or invalid authentication
- `PERMISSION_DENIED` - Insufficient permissions
- `VALIDATION_ERROR` - Input validation failed
- `USER_NOT_FOUND` - User doesn't exist
- `RECORD_NOT_FOUND` - Record doesn't exist
- `DUPLICATE_USER` - Username or email already exists

---

## Validation Rules

### Financial Records
- `amount`: Must be positive number
- `type`: Must be 'income' or 'expense'
- `category`: Non-empty string
- `transaction_date`: Valid date (YYYY-MM-DD)
- `description`: Optional string

### Users
- `username`: Minimum 3 characters, must be unique
- `email`: Valid email format, must be unique
- `password`: Minimum 6 characters
- `role`: One of 'viewer', 'analyst', 'admin'
- `status`: 'active' or 'inactive'

---

## Sample Requests

### Create an Income Record
```bash
curl -X POST http://localhost:3001/api/records \
  -H "Content-Type: application/json" \
  -H "x-user-id: 2" \
  -H "x-user-role: analyst" \
  -d '{
    "amount": 3000,
    "type": "income",
    "category": "freelance",
    "description": "Web development project",
    "transaction_date": "2024-01-22"
  }'
```

### Get Monthly Trends
```bash
curl http://localhost:3001/api/dashboard/trends/monthly \
  -H "x-user-id: 2" \
  -H "x-user-role: analyst"
```

### List All Users (Admin)
```bash
curl http://localhost:3001/api/users \
  -H "x-user-id: 1" \
  -H "x-user-role: admin"
```

---

## Key Design Decisions

1. **SQLite Database**: Chosen for simplicity, portability, and quick setup. Can be replaced with PostgreSQL/MySQL without code changes.

2. **Mock Authentication**: Header-based authentication for development. In production, implement JWT tokens or sessions.

3. **Role-Based Access Control**: Implemented at route level using middleware. Enforces permissions consistently.

4. **Service Layer**: Separates business logic from routes. Easy to test and modify.

5. **Validation Layer**: Centralized validation for consistent error messages.

6. **Soft Deletes**: Users are marked inactive instead of deleted to maintain data integrity.

7. **Pagination**: Limits query results to prevent performance issues.

8. **Aggregation Queries**: Dashboard endpoints use SQL aggregations for efficiency.

---

## Assumptions

1. Users can only access their own records unless they are admins.
2. Analysts can create/update their own records only.
3. All timestamps are in UTC.
4. Email and username are unique identifiers.
5. Role changes take effect immediately.
6. Financial amounts are stored as real numbers (supports decimals).

---

## Improvements for Production

1. **JWT Authentication**: Replace header-based auth with JWT tokens
2. **Password Hashing**: Use bcrypt for password storage
3. **Rate Limiting**: Prevent brute force attacks
4. **Request Logging**: Add morgan for request logging
5. **Unit Tests**: Add Jest/Mocha test suite
6. **API Documentation**: Swagger/OpenAPI integration
7. **Database Migrations**: Use tools like Knex.js or Sequelize
8. **Environment-based Configuration**: Different configs for dev/prod
9. **Caching**: Redis for frequently accessed data
10. **Soft Delete Enforcement**: Add is_deleted column for all tables

---

## Troubleshooting

**Database not found error:**
```bash
npm run init-db
```

**Port already in use:**
Change PORT in .env file

**Authentication failing:**
Ensure headers are set correctly:
- `x-user-id`: numeric user ID
- `x-user-role`: one of viewer/analyst/admin

---

## License

MIT
