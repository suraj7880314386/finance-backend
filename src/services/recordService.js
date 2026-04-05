const { getDb } = require("../config/database");
const { AppError } = require("../utils/response");

class RecordService {
  // ── Get by ID (non-deleted) ───────────────────────────────
  static findById(id) {
    const db = getDb();
    return db
      .prepare("SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0")
      .get(id);
  }

  // ── List with filters + pagination ────────────────────────
  static list({ page = 1, limit = 20, type, category, startDate, endDate, search, userId }) {
    const db = getDb();
    const offset = (page - 1) * limit;
    const conditions = ["is_deleted = 0"];
    const params = [];

    if (userId) {
      conditions.push("user_id = ?");
      params.push(userId);
    }
    if (type) {
      conditions.push("type = ?");
      params.push(type);
    }
    if (category) {
      conditions.push("category = ?");
      params.push(category);
    }
    if (startDate) {
      conditions.push("date >= ?");
      params.push(startDate);
    }
    if (endDate) {
      conditions.push("date <= ?");
      params.push(endDate);
    }
    if (search) {
      conditions.push("(description LIKE ? OR category LIKE ?)");
      params.push(`%${search}%`, `%${search}%`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const total = db
      .prepare(`SELECT COUNT(*) as count FROM financial_records ${where}`)
      .get(...params).count;

    const records = db
      .prepare(
        `SELECT * FROM financial_records ${where}
         ORDER BY date DESC, created_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(...params, limit, offset);

    return { records, total };
  }

  // ── Create ────────────────────────────────────────────────
  static create({ user_id, amount, type, category, date, description }) {
    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO financial_records (user_id, amount, type, category, date, description)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(user_id, Number(amount), type, category, date, description || null);

    return this.findById(result.lastInsertRowid);
  }

  // ── Update ────────────────────────────────────────────────
  static update(id, fields) {
    const db = getDb();
    const existing = this.findById(id);
    if (!existing) throw new AppError("Record not found", 404);

    const allowed = ["amount", "type", "category", "date", "description"];
    const sets = [];
    const values = [];

    for (const key of allowed) {
      if (fields[key] !== undefined) {
        let val = fields[key];
        if (key === "amount") val = Number(val);
        sets.push(`${key} = ?`);
        values.push(val);
      }
    }

    if (sets.length === 0) throw new AppError("No valid fields to update", 400);

    sets.push("updated_at = datetime('now')");
    values.push(id);

    db.prepare(`UPDATE financial_records SET ${sets.join(", ")} WHERE id = ?`).run(
      ...values
    );

    return this.findById(id);
  }

  // ── Soft delete ───────────────────────────────────────────
  static softDelete(id) {
    const db = getDb();
    const existing = this.findById(id);
    if (!existing) throw new AppError("Record not found", 404);

    db.prepare(
      "UPDATE financial_records SET is_deleted = 1, updated_at = datetime('now') WHERE id = ?"
    ).run(id);

    return existing;
  }

  // ── Hard delete (admin only) ──────────────────────────────
  static hardDelete(id) {
    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM financial_records WHERE id = ?")
      .get(id);
    if (!existing) throw new AppError("Record not found", 404);

    db.prepare("DELETE FROM financial_records WHERE id = ?").run(id);
    return existing;
  }
}

module.exports = RecordService;
