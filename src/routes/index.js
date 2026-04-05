const { Router } = require("express");
const authRoutes = require("./authRoutes");
const userRoutes = require("./userRoutes");
const recordRoutes = require("./recordRoutes");
const dashboardRoutes = require("./dashboardRoutes");

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/records", recordRoutes);
router.use("/dashboard", dashboardRoutes);

// Health check
router.get("/health", (req, res) => {
  res.json({ success: true, message: "Finance API is running", timestamp: new Date().toISOString() });
});

module.exports = router;
