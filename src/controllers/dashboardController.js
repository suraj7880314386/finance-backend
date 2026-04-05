const DashboardService = require("../services/dashboardService");
const { success } = require("../utils/response");

class DashboardController {
  /**
   * GET /api/dashboard/summary
   */
  static summary(req, res, next) {
    try {
      const data = DashboardService.getSummary();
      return success(res, data);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/dashboard/categories
   */
  static categories(req, res, next) {
    try {
      const data = DashboardService.getCategoryBreakdown();
      return success(res, data);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/dashboard/trends/monthly
   */
  static monthlyTrends(req, res, next) {
    try {
      const data = DashboardService.getMonthlyTrends();
      return success(res, data);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/dashboard/trends/weekly
   */
  static weeklyTrends(req, res, next) {
    try {
      const data = DashboardService.getWeeklyTrends();
      return success(res, data);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/dashboard/recent
   */
  static recentActivity(req, res, next) {
    try {
      const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
      const data = DashboardService.getRecentActivity(limit);
      return success(res, data);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/dashboard/top-expenses
   */
  static topExpenses(req, res, next) {
    try {
      const limit = Math.min(20, Math.max(1, parseInt(req.query.limit) || 5));
      const data = DashboardService.getTopExpenseCategories(limit);
      return success(res, data);
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/dashboard/full — aggregated endpoint returning everything
   */
  static full(req, res, next) {
    try {
      const data = {
        summary: DashboardService.getSummary(),
        category_breakdown: DashboardService.getCategoryBreakdown(),
        monthly_trends: DashboardService.getMonthlyTrends(),
        recent_activity: DashboardService.getRecentActivity(10),
        top_expense_categories: DashboardService.getTopExpenseCategories(5),
      };
      return success(res, data);
    } catch (err) {
      next(err);
    }
  }
}

module.exports = DashboardController;
