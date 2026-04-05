const { getDb } = require("../config/database");

class DashboardService {
  /**
   * Overall summary: total income, total expenses, net balance
   */
  static getSummary() {
    const db = getDb();
    const row = db
      .prepare(
        `SELECT
          COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS total_income,
          COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses,
          COUNT(*) AS total_records
         FROM financial_records
         WHERE is_deleted = 0`
      )
      .get();

    return {
      total_income: row.total_income,
      total_expenses: row.total_expenses,
      net_balance: row.total_income - row.total_expenses,
      total_records: row.total_records,
    };
  }

  /**
   * Category-wise breakdown
   */
  static getCategoryBreakdown() {
    const db = getDb();
    return db
      .prepare(
        `SELECT
          category,
          type,
          SUM(amount) AS total,
          COUNT(*)    AS count
         FROM financial_records
         WHERE is_deleted = 0
         GROUP BY category, type
         ORDER BY total DESC`
      )
      .all();
  }

  /**
   * Monthly trends (last 12 months)
   */
  static getMonthlyTrends() {
    const db = getDb();
    return db
      .prepare(
        `SELECT
          strftime('%Y-%m', date) AS month,
          SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS income,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses,
          SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) AS net
         FROM financial_records
         WHERE is_deleted = 0
         GROUP BY month
         ORDER BY month DESC
         LIMIT 12`
      )
      .all();
  }

  /**
   * Recent activity — last N records
   */
  static getRecentActivity(limit = 10) {
    const db = getDb();
    return db
      .prepare(
        `SELECT fr.*, u.username
         FROM financial_records fr
         JOIN users u ON u.id = fr.user_id
         WHERE fr.is_deleted = 0
         ORDER BY fr.date DESC, fr.created_at DESC
         LIMIT ?`
      )
      .all(limit);
  }

  /**
   * Top spending categories
   */
  static getTopExpenseCategories(limit = 5) {
    const db = getDb();
    return db
      .prepare(
        `SELECT category, SUM(amount) AS total, COUNT(*) AS count
         FROM financial_records
         WHERE is_deleted = 0 AND type = 'expense'
         GROUP BY category
         ORDER BY total DESC
         LIMIT ?`
      )
      .all(limit);
  }

  /**
   * Income vs Expense ratio by month (weekly granularity)
   */
  static getWeeklyTrends() {
    const db = getDb();
    return db
      .prepare(
        `SELECT
          strftime('%Y-W%W', date) AS week,
          SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS income,
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expenses
         FROM financial_records
         WHERE is_deleted = 0
         GROUP BY week
         ORDER BY week DESC
         LIMIT 12`
      )
      .all();
  }
}

module.exports = DashboardService;
