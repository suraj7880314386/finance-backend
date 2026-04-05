const { VALID_RECORD_TYPES, VALID_CATEGORIES } = require("../config/constants");
const { AppError } = require("./response");

// ── Primitive checks ─────────────────────────────────────────
const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;
const isPositiveNumber = (v) => typeof v === "number" && v > 0;
const isValidEmail = (v) =>
  typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const isValidDate = (v) =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));

// ── User validators ─────────────────────────────────────────
function validateUserCreate(body) {
  const errors = [];

  if (!isNonEmptyString(body.username))
    errors.push("username is required");
  else if (body.username.trim().length < 3)
    errors.push("username must be at least 3 characters");

  if (!isNonEmptyString(body.email)) errors.push("email is required");
  else if (!isValidEmail(body.email)) errors.push("invalid email format");

  if (!isNonEmptyString(body.password)) errors.push("password is required");
  else if (body.password.length < 6)
    errors.push("password must be at least 6 characters");

  if (body.role && !["admin", "analyst", "viewer"].includes(body.role))
    errors.push("role must be admin, analyst, or viewer");

  if (errors.length) throw new AppError(errors.join("; "), 400);
}

function validateUserUpdate(body) {
  const errors = [];

  if (body.email !== undefined && !isValidEmail(body.email))
    errors.push("invalid email format");
  if (body.role !== undefined && !["admin", "analyst", "viewer"].includes(body.role))
    errors.push("role must be admin, analyst, or viewer");
  if (body.is_active !== undefined && ![0, 1, true, false].includes(body.is_active))
    errors.push("is_active must be boolean or 0/1");

  if (errors.length) throw new AppError(errors.join("; "), 400);
}

// ── Record validators ────────────────────────────────────────
function validateRecordCreate(body) {
  const errors = [];

  if (body.amount === undefined || !isPositiveNumber(Number(body.amount)))
    errors.push("amount must be a positive number");
  if (!VALID_RECORD_TYPES.includes(body.type))
    errors.push(`type must be one of: ${VALID_RECORD_TYPES.join(", ")}`);
  if (!isNonEmptyString(body.category))
    errors.push("category is required");
  if (!isValidDate(body.date))
    errors.push("date is required in YYYY-MM-DD format");

  if (errors.length) throw new AppError(errors.join("; "), 400);
}

function validateRecordUpdate(body) {
  const errors = [];

  if (body.amount !== undefined && !isPositiveNumber(Number(body.amount)))
    errors.push("amount must be a positive number");
  if (body.type !== undefined && !VALID_RECORD_TYPES.includes(body.type))
    errors.push(`type must be one of: ${VALID_RECORD_TYPES.join(", ")}`);
  if (body.date !== undefined && !isValidDate(body.date))
    errors.push("date must be in YYYY-MM-DD format");

  if (errors.length) throw new AppError(errors.join("; "), 400);
}

// ── Login validator ──────────────────────────────────────────
function validateLogin(body) {
  const errors = [];
  if (!isNonEmptyString(body.email)) errors.push("email is required");
  if (!isNonEmptyString(body.password)) errors.push("password is required");
  if (errors.length) throw new AppError(errors.join("; "), 400);
}

module.exports = {
  validateUserCreate,
  validateUserUpdate,
  validateRecordCreate,
  validateRecordUpdate,
  validateLogin,
};
