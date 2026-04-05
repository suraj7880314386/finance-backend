const { AppError } = require("../utils/response");

function errorHandler(err, req, res, _next) {
  // Log for debugging (in production use a proper logger)
  console.error(`[ERROR] ${req.method} ${req.originalUrl} →`, err.message);

  if (err instanceof AppError) {
    return res
      .status(err.statusCode)
      .json({ success: false, error: err.message });
  }

  // SQLite unique constraint
  if (err.message && err.message.includes("UNIQUE constraint failed")) {
    const field = err.message.split(".").pop();
    return res
      .status(409)
      .json({ success: false, error: `${field} already exists` });
  }

  // Fallback
  return res
    .status(500)
    .json({ success: false, error: "Internal server error" });
}

module.exports = { errorHandler };
