const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Finance Dashboard API",
      version: "1.0.0",
      description:
        "A RESTful backend for a finance dashboard system with role-based access control, financial record management, and analytics APIs.",
      contact: {
        name: "Developer",
      },
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Local development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your JWT token obtained from /api/auth/login",
        },
      },
      schemas: {
        // ── User ──────────────────────────────────────────
        User: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            username: { type: "string", example: "admin" },
            email: { type: "string", example: "admin@finance.app" },
            role: {
              type: "string",
              enum: ["admin", "analyst", "viewer"],
              example: "admin",
            },
            is_active: { type: "integer", enum: [0, 1], example: 1 },
            created_at: { type: "string", example: "2025-01-01 00:00:00" },
            updated_at: { type: "string", example: "2025-01-01 00:00:00" },
          },
        },
        UserCreate: {
          type: "object",
          required: ["username", "email", "password"],
          properties: {
            username: {
              type: "string",
              minLength: 3,
              example: "john_doe",
            },
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
            password: {
              type: "string",
              minLength: 6,
              example: "secure123",
            },
            role: {
              type: "string",
              enum: ["admin", "analyst", "viewer"],
              default: "viewer",
              example: "viewer",
            },
          },
        },
        UserUpdate: {
          type: "object",
          properties: {
            username: { type: "string", example: "updated_name" },
            email: { type: "string", format: "email", example: "new@email.com" },
            role: {
              type: "string",
              enum: ["admin", "analyst", "viewer"],
              example: "analyst",
            },
            is_active: { type: "boolean", example: true },
          },
        },

        // ── Auth ──────────────────────────────────────────
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", example: "admin@finance.app" },
            password: { type: "string", example: "admin123" },
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            data: {
              type: "object",
              properties: {
                user: { $ref: "#/components/schemas/User" },
                token: {
                  type: "string",
                  example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                },
              },
            },
          },
        },

        // ── Financial Record ──────────────────────────────
        FinancialRecord: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            user_id: { type: "integer", example: 1 },
            amount: { type: "number", example: 5000 },
            type: { type: "string", enum: ["income", "expense"], example: "income" },
            category: { type: "string", example: "Salary" },
            date: { type: "string", format: "date", example: "2025-03-15" },
            description: { type: "string", example: "Monthly salary" },
            is_deleted: { type: "integer", example: 0 },
            created_at: { type: "string", example: "2025-03-15 10:00:00" },
            updated_at: { type: "string", example: "2025-03-15 10:00:00" },
          },
        },
        RecordCreate: {
          type: "object",
          required: ["amount", "type", "category", "date"],
          properties: {
            amount: { type: "number", minimum: 0.01, example: 5000 },
            type: { type: "string", enum: ["income", "expense"], example: "income" },
            category: { type: "string", example: "Salary" },
            date: { type: "string", format: "date", example: "2025-03-15" },
            description: { type: "string", example: "Monthly salary" },
          },
        },
        RecordUpdate: {
          type: "object",
          properties: {
            amount: { type: "number", example: 5500 },
            type: { type: "string", enum: ["income", "expense"] },
            category: { type: "string", example: "Freelance" },
            date: { type: "string", format: "date", example: "2025-03-20" },
            description: { type: "string", example: "Updated description" },
          },
        },

        // ── Dashboard ─────────────────────────────────────
        DashboardSummary: {
          type: "object",
          properties: {
            total_income: { type: "number", example: 23800 },
            total_expenses: { type: "number", example: 4500 },
            net_balance: { type: "number", example: 19300 },
            total_records: { type: "integer", example: 16 },
          },
        },
        CategoryBreakdown: {
          type: "array",
          items: {
            type: "object",
            properties: {
              category: { type: "string", example: "Salary" },
              type: { type: "string", example: "income" },
              total: { type: "number", example: 15000 },
              count: { type: "integer", example: 3 },
            },
          },
        },
        MonthlyTrend: {
          type: "array",
          items: {
            type: "object",
            properties: {
              month: { type: "string", example: "2025-03" },
              income: { type: "number", example: 7000 },
              expenses: { type: "number", example: 1950 },
              net: { type: "number", example: 5050 },
            },
          },
        },

        // ── Common ────────────────────────────────────────
        SuccessResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            data: { type: "object" },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            error: { type: "string", example: "Error message" },
          },
        },
        PaginatedResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            data: { type: "array", items: {} },
            pagination: {
              type: "object",
              properties: {
                page: { type: "integer", example: 1 },
                limit: { type: "integer", example: 20 },
                total: { type: "integer", example: 50 },
                totalPages: { type: "integer", example: 3 },
              },
            },
          },
        },
      },
    },
    tags: [
      { name: "Auth", description: "Authentication & registration" },
      { name: "Users", description: "User management (Admin only)" },
      { name: "Records", description: "Financial records CRUD" },
      { name: "Dashboard", description: "Analytics & summaries" },
    ],
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
