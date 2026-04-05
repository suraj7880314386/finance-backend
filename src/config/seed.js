const { getDb, closeDb } = require("./database");
const bcrypt = require("bcryptjs");

function seed() {
  const db = getDb();

  // Clear existing data
  db.exec("DELETE FROM financial_records");
  db.exec("DELETE FROM users");

  // Create users
  const hash = (pw) => bcrypt.hashSync(pw, 10);

  const insertUser = db.prepare(
    "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)"
  );

  const users = [
    ["admin", "admin@finance.app", hash("admin123"), "admin"],
    ["analyst_jane", "jane@finance.app", hash("jane123"), "analyst"],
    ["viewer_bob", "bob@finance.app", hash("bob123"), "viewer"],
  ];

  for (const u of users) insertUser.run(...u);

  // Create sample financial records
  const insertRecord = db.prepare(`
    INSERT INTO financial_records (user_id, amount, type, category, date, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const records = [
    [1, 5000, "income", "Salary", "2025-01-15", "Monthly salary - January"],
    [1, 1200, "expense", "Rent", "2025-01-01", "Office rent"],
    [1, 300, "expense", "Utilities", "2025-01-05", "Electricity bill"],
    [1, 5000, "income", "Salary", "2025-02-15", "Monthly salary - February"],
    [1, 1200, "expense", "Rent", "2025-02-01", "Office rent"],
    [1, 150, "expense", "Software", "2025-02-10", "SaaS subscription"],
    [1, 800, "income", "Freelance", "2025-02-20", "Consulting gig"],
    [1, 5000, "income", "Salary", "2025-03-15", "Monthly salary - March"],
    [1, 1200, "expense", "Rent", "2025-03-01", "Office rent"],
    [1, 500, "expense", "Travel", "2025-03-12", "Client visit travel"],
    [1, 2000, "income", "Investment", "2025-03-25", "Dividend income"],
    [1, 250, "expense", "Meals", "2025-03-18", "Team lunch"],
    [2, 3000, "income", "Salary", "2025-01-15", "Analyst salary"],
    [2, 400, "expense", "Utilities", "2025-01-10", "Internet + phone"],
    [2, 3000, "income", "Salary", "2025-02-15", "Analyst salary"],
    [2, 600, "expense", "Software", "2025-02-08", "Data tools license"],
  ];

  for (const r of records) insertRecord.run(...r);

  console.log("✅ Database seeded successfully!");
  console.log("   Users created: admin / analyst_jane / viewer_bob");
  console.log("   Passwords: admin123 / jane123 / bob123");
  console.log(`   Financial records: ${records.length}`);

  closeDb();
}

seed();
