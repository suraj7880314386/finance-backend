const { getDb } = require("../config/database");
const bcrypt = require("bcryptjs");
const { AppError } = require("../utils/response");

class UserService {
  // ── Find helpers ──────────────────────────────────────────
  static findById(id) {
    const db = getDb();
    return db
      .prepare(
        "SELECT id, username, email, role, is_active, created_at, updated_at FROM users WHERE id = ?"
      )
      .get(id);
  }

  static findByEmail(email) {
    const db = getDb();
    return db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  }

  // ── List with pagination ──────────────────────────────────
  static list({ page = 1, limit = 20 }) {
    const db = getDb();
    const offset = (page - 1) * limit;

    const total = db.prepare("SELECT COUNT(*) as count FROM users").get().count;

    const users = db
      .prepare(
        `SELECT id, username, email, role, is_active, created_at, updated_at
         FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?`
      )
      .all(limit, offset);

    return { users, total };
  }

  // ── Create ────────────────────────────────────────────────
  static create({ username, email, password, role = "viewer" }) {
    const db = getDb();
    const hashedPassword = bcrypt.hashSync(password, 10);

    const result = db
      .prepare(
        "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)"
      )
      .run(username.trim(), email.trim().toLowerCase(), hashedPassword, role);

    return this.findById(result.lastInsertRowid);
  }

  // ── Update ────────────────────────────────────────────────
  static update(id, fields) {
    const db = getDb();
    const existing = this.findById(id);
    if (!existing) throw new AppError("User not found", 404);

    const allowed = ["username", "email", "role", "is_active"];
    const sets = [];
    const values = [];

    for (const key of allowed) {
      if (fields[key] !== undefined) {
        let val = fields[key];
        if (key === "is_active") val = val ? 1 : 0;
        if (key === "email") val = val.trim().toLowerCase();
        sets.push(`${key} = ?`);
        values.push(val);
      }
    }

    if (sets.length === 0) throw new AppError("No valid fields to update", 400);

    sets.push("updated_at = datetime('now')");
    values.push(id);

    db.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...values);

    return this.findById(id);
  }

  // ── Delete ────────────────────────────────────────────────
  static delete(id) {
    const db = getDb();
    const existing = this.findById(id);
    if (!existing) throw new AppError("User not found", 404);

    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    return existing;
  }

  // ── Authenticate ──────────────────────────────────────────
  static authenticate(email, password) {
    const user = this.findByEmail(email.trim().toLowerCase());
    if (!user) throw new AppError("Invalid email or password", 401);
    if (!user.is_active) throw new AppError("Account is deactivated", 403);

    const valid = bcrypt.compareSync(password, user.password);
    if (!valid) throw new AppError("Invalid email or password", 401);

    const { password: _, ...safeUser } = user;
    return safeUser;
  }
}

module.exports = UserService;
