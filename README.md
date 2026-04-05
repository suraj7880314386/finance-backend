# Finance Data Processing & Access Control Backend

A RESTful backend for a finance dashboard system with role-based access control, financial record management, and analytics APIs. Built with **Node.js**, **Express**, and **SQLite**.

---

## Table of Contents

- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Setup & Running](#setup--running)
- [Database Schema](#database-schema)
- [Authentication](#authentication)
- [Role-Based Access Control](#role-based-access-control)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Assumptions & Tradeoffs](#assumptions--tradeoffs)
- [Project Structure](#project-structure)

---

## Architecture

The project follows a layered architecture with clear separation of concerns:

```
Request → Routes → Middleware (Auth + RBAC) → Controllers → Services → Database
```

- **Routes** — Define endpoint paths and attach middleware
- **Middleware** — JWT authentication, role authorization, rate limiting, error handling
- **Controllers** — Handle HTTP request/response, delegate to services
- **Services** — Contain all business logic and database queries
- **Utils** — Validators, response helpers, custom errors

This structure keeps each layer focused on a single responsibility, making the code easy to test and maintain.

---

## Tech Stack

| Component      | Choice                    | Reason                                              |
|----------------|---------------------------|-----------------------------------------------------|
| Runtime        | Node.js 18+               | Widely used, great async I/O                        |
| Framework      | Express 4                 | Minimal, flexible, well-documented                  |
| Database       | SQLite (better-sqlite3)   | Zero-config, file-based, perfect for evaluation      |
| Auth           | JWT (jsonwebtoken)        | Stateless, scalable token-based auth                |
| Password Hash  | bcryptjs                  | Secure password hashing                              |
| Rate Limiting  | express-rate-limit        | Simple request throttling                            |

---

## Setup & Running

### Prerequisites

- Node.js ≥ 18
- npm

### Installation

```bash
git clone <repo-url>
cd finance-backend
npm install
```

### Seed the Database (optional)

Creates 3 demo users and 16 sample financial records:

```bash
npm run seed
```

**Seeded users:**

| Username      | Email               | Password  | Role    |
|---------------|---------------------|-----------|---------|
| admin         | admin@finance.app   | admin123  | admin   |
| analyst_jane  | jane@finance.app    | jane123   | analyst |
| viewer_bob    | bob@finance.app     | bob123    | viewer  |

### Start the Server

```bash
npm start
# or with auto-reload:
npm run dev
```

Server runs at `http://localhost:3000` by default.

### Run Tests

```bash
npm test
```

---

## Database Schema

### Users

| Column     | Type    | Constraints                          |
|------------|---------|--------------------------------------|
| id         | INTEGER | PRIMARY KEY, AUTOINCREMENT           |
| username   | TEXT    | NOT NULL, UNIQUE                     |
| email      | TEXT    | NOT NULL, UNIQUE                     |
| password   | TEXT    | NOT NULL (bcrypt hash)               |
| role       | TEXT    | DEFAULT 'viewer', CHECK(admin/analyst/viewer) |
| is_active  | INTEGER | DEFAULT 1                            |
| created_at | TEXT    | DEFAULT datetime('now')              |
| updated_at | TEXT    | DEFAULT datetime('now')              |

### Financial Records

| Column      | Type    | Constraints                          |
|-------------|---------|--------------------------------------|
| id          | INTEGER | PRIMARY KEY, AUTOINCREMENT           |
| user_id     | INTEGER | FK → users(id)                       |
| amount      | REAL    | NOT NULL                             |
| type        | TEXT    | CHECK(income/expense)                |
| category    | TEXT    | NOT NULL                             |
| date        | TEXT    | NOT NULL (YYYY-MM-DD)                |
| description | TEXT    | Nullable                             |
| is_deleted  | INTEGER | DEFAULT 0 (soft delete)              |
| created_at  | TEXT    | DEFAULT datetime('now')              |
| updated_at  | TEXT    | DEFAULT datetime('now')              |

---

## Authentication

The API uses **JWT Bearer tokens**. Include the token in the `Authorization` header:

```
Authorization: Bearer <your-token>
```

Tokens expire after **24 hours**. Obtain a token via `/api/auth/login` or `/api/auth/register`.

---

## Role-Based Access Control

| Action                        | Viewer | Analyst | Admin |
|-------------------------------|--------|---------|-------|
| View own profile (GET /me)    | ✅     | ✅      | ✅    |
| View financial records        | ✅     | ✅      | ✅    |
| Access dashboard/analytics    | ❌     | ✅      | ✅    |
| Create/update/delete records  | ❌     | ❌      | ✅    |
| Manage users                  | ❌     | ❌      | ✅    |

Access control is enforced via the `authorize()` middleware, applied at the route level.

---

## API Reference

All responses follow a consistent format:

```json
// Success
{ "success": true, "data": { ... } }

// Paginated
{ "success": true, "data": [...], "pagination": { "page": 1, "limit": 20, "total": 50, "totalPages": 3 } }

// Error
{ "success": false, "error": "Error message" }
```

### Auth

| Method | Endpoint             | Auth | Description          |
|--------|----------------------|------|----------------------|
| POST   | /api/auth/register   | No   | Register a new user  |
| POST   | /api/auth/login      | No   | Login, get JWT token |
| GET    | /api/auth/me         | Yes  | Get current user     |

**POST /api/auth/register**
```json
{
  "username": "john",
  "email": "john@example.com",
  "password": "secure123",
  "role": "viewer"          // optional, defaults to "viewer"
}
```

**POST /api/auth/login**
```json
{
  "email": "admin@finance.app",
  "password": "admin123"
}
```

### Users (Admin only)

| Method | Endpoint         | Description          |
|--------|------------------|----------------------|
| GET    | /api/users       | List users (paginated) |
| GET    | /api/users/:id   | Get user by ID       |
| POST   | /api/users       | Create user          |
| PUT    | /api/users/:id   | Update user          |
| DELETE | /api/users/:id   | Delete user          |

**Query params:** `?page=1&limit=20`

### Financial Records

| Method | Endpoint                     | Role  | Description              |
|--------|------------------------------|-------|--------------------------|
| GET    | /api/records                 | All   | List records (filtered)  |
| GET    | /api/records/:id             | All   | Get record by ID         |
| POST   | /api/records                 | Admin | Create record            |
| PUT    | /api/records/:id             | Admin | Update record            |
| DELETE | /api/records/:id             | Admin | Soft delete record       |
| DELETE | /api/records/:id/permanent   | Admin | Hard delete record       |

**Filter query params:**
- `?type=income` or `?type=expense`
- `?category=Salary`
- `?start_date=2025-01-01&end_date=2025-03-31`
- `?search=rent`
- `?page=1&limit=20`

**POST /api/records**
```json
{
  "amount": 5000,
  "type": "income",
  "category": "Salary",
  "date": "2025-03-15",
  "description": "Monthly salary"
}
```

### Dashboard (Analyst + Admin)

| Method | Endpoint                       | Description                  |
|--------|--------------------------------|------------------------------|
| GET    | /api/dashboard/summary         | Total income/expenses/balance |
| GET    | /api/dashboard/categories      | Category-wise breakdown      |
| GET    | /api/dashboard/trends/monthly  | Monthly income vs expenses   |
| GET    | /api/dashboard/trends/weekly   | Weekly trends                |
| GET    | /api/dashboard/recent          | Recent activity              |
| GET    | /api/dashboard/top-expenses    | Top expense categories       |
| GET    | /api/dashboard/full            | All dashboard data combined  |

**Example: GET /api/dashboard/summary**
```json
{
  "success": true,
  "data": {
    "total_income": 23800,
    "total_expenses": 4500,
    "net_balance": 19300,
    "total_records": 16
  }
}
```

### Health Check

| Method | Endpoint      | Description              |
|--------|---------------|--------------------------|
| GET    | /api/health   | API status (no auth)     |

---

## Testing

Tests use Node.js built-in test runner — no extra dependencies needed.

```bash
npm test
```

**Test coverage includes:**
- Authentication (login, register, token validation)
- Role-based access control (all 3 roles tested against protected endpoints)
- Financial records CRUD (create, read, update, soft delete)
- Filtering and pagination
- Dashboard analytics endpoints
- Input validation and error handling
- 404 and unauthorized scenarios

---

## Assumptions & Tradeoffs

1. **SQLite for simplicity** — Chose SQLite over PostgreSQL/MySQL to make the project runnable with zero external dependencies. In production, swap to a proper RDBMS by changing `database.js`.

2. **Soft delete for records** — Financial records use soft delete (`is_deleted` flag) by default. Hard delete is available as a separate admin-only endpoint. This preserves audit trails.

3. **All roles can view records** — Viewers can see all financial records (read-only). In a real system, you might scope visibility to the user's own records or department.

4. **Dashboard restricted to analyst+admin** — Viewers don't need analytics access. This is a deliberate access control decision to demonstrate role differentiation.

5. **Categories are flexible** — The system accepts any category string rather than enforcing a strict enum, allowing users to create custom categories. A suggested list is in `constants.js`.

6. **No email verification** — Registration doesn't verify email addresses. This would be added in production.

7. **Rate limiting** — Set to 100 requests per 15 minutes per IP. Configurable in `app.js`.

8. **Synchronous SQLite** — `better-sqlite3` uses synchronous calls which is actually faster for SQLite than async alternatives, and simplifies the code.

---

## Project Structure

```
finance-backend/
├── package.json
├── .gitignore
├── .env.example
├── README.md
├── data/                        # SQLite DB file (auto-created)
└── src/
    ├── server.js                # Entry point
    ├── app.js                   # Express app setup
    ├── config/
    │   ├── constants.js         # App configuration
    │   ├── database.js          # SQLite connection & schema
    │   └── seed.js              # Database seeder
    ├── middleware/
    │   ├── auth.js              # JWT authentication
    │   ├── rbac.js              # Role-based authorization
    │   └── errorHandler.js      # Global error handler
    ├── controllers/
    │   ├── authController.js    # Login/register handlers
    │   ├── userController.js    # User CRUD handlers
    │   ├── recordController.js  # Financial record handlers
    │   └── dashboardController.js # Analytics handlers
    ├── services/
    │   ├── userService.js       # User business logic
    │   ├── recordService.js     # Record business logic
    │   └── dashboardService.js  # Aggregation queries
    ├── routes/
    │   ├── index.js             # Route registry
    │   ├── authRoutes.js
    │   ├── userRoutes.js
    │   ├── recordRoutes.js
    │   └── dashboardRoutes.js
    ├── utils/
    │   ├── response.js          # Response helpers & AppError
    │   └── validators.js        # Input validation
    └── tests/
        └── api.test.js          # Integration tests
```

---

## Optional Enhancements Implemented

- ✅ JWT Authentication
- ✅ Pagination for all list endpoints
- ✅ Search support (records)
- ✅ Soft delete functionality
- ✅ Rate limiting
- ✅ Integration tests
- ✅ Comprehensive API documentation (this README)
- ✅ Consistent error responses with proper HTTP status codes
