const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../config/constants");
const { AppError } = require("../utils/response");
const { getDb } = require("../config/database");

/**
 * Verifies JWT token and attaches user to req.user
 */
function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      throw new AppError("Authentication required. Provide Bearer token.", 401);
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    // Verify user still exists and is active
    const db = getDb();
    const user = db
      .prepare("SELECT id, username, email, role, is_active FROM users WHERE id = ?")
      .get(decoded.id);

    if (!user) throw new AppError("User no longer exists", 401);
    if (!user.is_active) throw new AppError("Account is deactivated", 403);

    req.user = user;
    next();
  } catch (err) {
    if (err instanceof AppError) {
      return res.status(err.statusCode).json({ success: false, error: err.message });
    }
    if (err.name === "JsonWebTokenError") {
      return res.status(401).json({ success: false, error: "Invalid token" });
    }
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, error: "Token expired" });
    }
    return res.status(500).json({ success: false, error: "Authentication failed" });
  }
}

module.exports = { authenticate };
