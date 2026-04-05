// ── Custom Error ──────────────────────────────────────────────
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// ── Standard response helpers ────────────────────────────────
function success(res, data, statusCode = 200) {
  return res.status(statusCode).json({ success: true, data });
}

function paginated(res, { data, page, limit, total }) {
  return res.status(200).json({
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}

function error(res, message, statusCode = 500) {
  return res.status(statusCode).json({ success: false, error: message });
}

module.exports = { AppError, success, paginated, error };
