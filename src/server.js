const app = require("./app");
const { PORT } = require("./config/constants");
const { getDb } = require("./config/database");

// Ensure database is initialised on startup
getDb();

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════════╗
  ║   Finance Backend API                            ║
  ║   Server:    http://localhost:${PORT}                ║
  ║   API Docs:  http://localhost:${PORT}/api-docs      ║
  ║                                                  ║
  ║   Endpoints:                                     ║
  ║   POST   /api/auth/register                      ║
  ║   POST   /api/auth/login                         ║
  ║   GET    /api/auth/me                            ║
  ║   GET    /api/users          (admin)             ║
  ║   GET    /api/records        (all roles)         ║
  ║   POST   /api/records        (admin)             ║
  ║   GET    /api/dashboard/full (analyst+admin)     ║
  ║   GET    /api/health                             ║
  ╚══════════════════════════════════════════════════╝
  `);
});
