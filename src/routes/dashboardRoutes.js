const { Router } = require("express");
const DashboardController = require("../controllers/dashboardController");
const { authenticate } = require("../middleware/auth");
const { authorize } = require("../middleware/rbac");

const router = Router();

// Dashboard accessible to analyst and admin
router.use(authenticate, authorize("admin", "analyst"));

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get financial summary (total income, expenses, net balance)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Financial summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/DashboardSummary'
 *       403:
 *         description: Analyst or Admin access required
 */
router.get("/summary", DashboardController.summary);

/**
 * @swagger
 * /api/dashboard/categories:
 *   get:
 *     summary: Get category-wise breakdown of income and expenses
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Category breakdown
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/CategoryBreakdown'
 */
router.get("/categories", DashboardController.categories);

/**
 * @swagger
 * /api/dashboard/trends/monthly:
 *   get:
 *     summary: Get monthly income vs expense trends (last 12 months)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Monthly trends
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/MonthlyTrend'
 */
router.get("/trends/monthly", DashboardController.monthlyTrends);

/**
 * @swagger
 * /api/dashboard/trends/weekly:
 *   get:
 *     summary: Get weekly income vs expense trends (last 12 weeks)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Weekly trends
 */
router.get("/trends/weekly", DashboardController.weeklyTrends);

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     summary: Get recent financial activity
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 50
 *         description: Number of recent records to return
 *     responses:
 *       200:
 *         description: Recent activity list
 */
router.get("/recent", DashboardController.recentActivity);

/**
 * @swagger
 * /api/dashboard/top-expenses:
 *   get:
 *     summary: Get top expense categories
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 5
 *           maximum: 20
 *         description: Number of top categories to return
 *     responses:
 *       200:
 *         description: Top expense categories
 */
router.get("/top-expenses", DashboardController.topExpenses);

/**
 * @swagger
 * /api/dashboard/full:
 *   get:
 *     summary: Get complete dashboard data (all analytics combined)
 *     description: Returns summary, category breakdown, monthly trends, recent activity, and top expense categories in a single response.
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Full dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     summary:
 *                       $ref: '#/components/schemas/DashboardSummary'
 *                     category_breakdown:
 *                       $ref: '#/components/schemas/CategoryBreakdown'
 *                     monthly_trends:
 *                       $ref: '#/components/schemas/MonthlyTrend'
 *                     recent_activity:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/FinancialRecord'
 *                     top_expense_categories:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           category:
 *                             type: string
 *                           total:
 *                             type: number
 *                           count:
 *                             type: integer
 */
router.get("/full", DashboardController.full);

module.exports = router;
