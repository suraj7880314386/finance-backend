module.exports = {
  PORT: process.env.PORT || 3000,
  JWT_SECRET: process.env.JWT_SECRET || "finance-backend-secret-key-change-in-production",
  JWT_EXPIRES_IN: "24h",
  ROLES: {
    ADMIN: "admin",
    ANALYST: "analyst",
    VIEWER: "viewer",
  },
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },
  VALID_RECORD_TYPES: ["income", "expense"],
  VALID_CATEGORIES: [
    "Salary",
    "Freelance",
    "Investment",
    "Rent",
    "Utilities",
    "Software",
    "Travel",
    "Meals",
    "Marketing",
    "Equipment",
    "Other",
  ],
};
