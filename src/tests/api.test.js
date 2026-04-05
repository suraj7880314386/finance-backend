const { describe, it, before, after } = require("node:test");
const assert = require("node:assert");
const http = require("node:http");
const app = require("../app");
const { getDb, closeDb } = require("../config/database");
const bcrypt = require("bcryptjs");

let server;
let baseUrl;
let adminToken;
let analystToken;
let viewerToken;

// ── Helper to make requests ──────────────────────────────────
function request(method, path, { body, token } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: { "Content-Type": "application/json" },
    };
    if (token) options.headers["Authorization"] = `Bearer ${token}`;

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

// ── Setup / Teardown ─────────────────────────────────────────
before(async () => {
  // Seed test users directly
  const db = getDb();
  db.exec("DELETE FROM financial_records");
  db.exec("DELETE FROM users");

  const hash = bcrypt.hashSync("password123", 10);
  db.prepare("INSERT INTO users (username, email, password, role) VALUES (?,?,?,?)").run(
    "testadmin", "admin@test.com", hash, "admin"
  );
  db.prepare("INSERT INTO users (username, email, password, role) VALUES (?,?,?,?)").run(
    "testanalyst", "analyst@test.com", hash, "analyst"
  );
  db.prepare("INSERT INTO users (username, email, password, role) VALUES (?,?,?,?)").run(
    "testviewer", "viewer@test.com", hash, "viewer"
  );

  server = http.createServer(app);
  await new Promise((res) => server.listen(0, () => res()));
  const port = server.address().port;
  baseUrl = `http://localhost:${port}`;

  // Get tokens
  const adminRes = await request("POST", "/api/auth/login", {
    body: { email: "admin@test.com", password: "password123" },
  });
  adminToken = adminRes.body.data.token;

  const analystRes = await request("POST", "/api/auth/login", {
    body: { email: "analyst@test.com", password: "password123" },
  });
  analystToken = analystRes.body.data.token;

  const viewerRes = await request("POST", "/api/auth/login", {
    body: { email: "viewer@test.com", password: "password123" },
  });
  viewerToken = viewerRes.body.data.token;
});

after(() => {
  server.close();
  closeDb();
});

// ═══════════════════════════════════════════════════════════════
// AUTH TESTS
// ═══════════════════════════════════════════════════════════════
describe("Auth", () => {
  it("should login with valid credentials", async () => {
    const res = await request("POST", "/api/auth/login", {
      body: { email: "admin@test.com", password: "password123" },
    });
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.data.token);
  });

  it("should reject invalid credentials", async () => {
    const res = await request("POST", "/api/auth/login", {
      body: { email: "admin@test.com", password: "wrong" },
    });
    assert.strictEqual(res.status, 401);
  });

  it("should register a new user", async () => {
    const res = await request("POST", "/api/auth/register", {
      body: {
        username: "newuser",
        email: "new@test.com",
        password: "secure123",
      },
    });
    assert.strictEqual(res.status, 201);
    assert.ok(res.body.data.token);
    assert.strictEqual(res.body.data.user.role, "viewer");
  });

  it("should reject registration with missing fields", async () => {
    const res = await request("POST", "/api/auth/register", {
      body: { email: "x@test.com" },
    });
    assert.strictEqual(res.status, 400);
  });

  it("should get current user with valid token", async () => {
    const res = await request("GET", "/api/auth/me", { token: adminToken });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.user.email, "admin@test.com");
  });

  it("should reject request without token", async () => {
    const res = await request("GET", "/api/auth/me");
    assert.strictEqual(res.status, 401);
  });
});

// ═══════════════════════════════════════════════════════════════
// RBAC TESTS
// ═══════════════════════════════════════════════════════════════
describe("Access Control", () => {
  it("admin can list users", async () => {
    const res = await request("GET", "/api/users", { token: adminToken });
    assert.strictEqual(res.status, 200);
  });

  it("analyst cannot list users", async () => {
    const res = await request("GET", "/api/users", { token: analystToken });
    assert.strictEqual(res.status, 403);
  });

  it("viewer cannot list users", async () => {
    const res = await request("GET", "/api/users", { token: viewerToken });
    assert.strictEqual(res.status, 403);
  });

  it("viewer cannot create records", async () => {
    const res = await request("POST", "/api/records", {
      token: viewerToken,
      body: { amount: 100, type: "income", category: "Salary", date: "2025-01-01" },
    });
    assert.strictEqual(res.status, 403);
  });

  it("viewer cannot access dashboard", async () => {
    const res = await request("GET", "/api/dashboard/summary", { token: viewerToken });
    assert.strictEqual(res.status, 403);
  });

  it("analyst can access dashboard", async () => {
    const res = await request("GET", "/api/dashboard/summary", { token: analystToken });
    assert.strictEqual(res.status, 200);
  });
});

// ═══════════════════════════════════════════════════════════════
// RECORDS CRUD TESTS
// ═══════════════════════════════════════════════════════════════
describe("Financial Records", () => {
  let recordId;

  it("admin can create a record", async () => {
    const res = await request("POST", "/api/records", {
      token: adminToken,
      body: {
        amount: 5000,
        type: "income",
        category: "Salary",
        date: "2025-03-15",
        description: "March salary",
      },
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.data.record.amount, 5000);
    recordId = res.body.data.record.id;
  });

  it("admin can update a record", async () => {
    const res = await request("PUT", `/api/records/${recordId}`, {
      token: adminToken,
      body: { amount: 5500, description: "March salary (updated)" },
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.data.record.amount, 5500);
  });

  it("all roles can view records", async () => {
    const res = await request("GET", "/api/records", { token: viewerToken });
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
  });

  it("supports filtering by type", async () => {
    const res = await request("GET", "/api/records?type=income", { token: adminToken });
    assert.strictEqual(res.status, 200);
    for (const r of res.body.data) {
      assert.strictEqual(r.type, "income");
    }
  });

  it("admin can soft-delete a record", async () => {
    const res = await request("DELETE", `/api/records/${recordId}`, { token: adminToken });
    assert.strictEqual(res.status, 200);

    // Should not appear in list anymore
    const listRes = await request("GET", `/api/records/${recordId}`, { token: adminToken });
    assert.strictEqual(listRes.status, 404);
  });

  it("rejects record with invalid data", async () => {
    const res = await request("POST", "/api/records", {
      token: adminToken,
      body: { amount: -100, type: "invalid", date: "not-a-date" },
    });
    assert.strictEqual(res.status, 400);
  });
});

// ═══════════════════════════════════════════════════════════════
// DASHBOARD TESTS
// ═══════════════════════════════════════════════════════════════
describe("Dashboard", () => {
  before(async () => {
    // Seed some records for dashboard
    await request("POST", "/api/records", {
      token: adminToken,
      body: { amount: 10000, type: "income", category: "Salary", date: "2025-04-01" },
    });
    await request("POST", "/api/records", {
      token: adminToken,
      body: { amount: 2000, type: "expense", category: "Rent", date: "2025-04-01" },
    });
  });

  it("returns summary with totals", async () => {
    const res = await request("GET", "/api/dashboard/summary", { token: adminToken });
    assert.strictEqual(res.status, 200);
    assert.ok("total_income" in res.body.data);
    assert.ok("total_expenses" in res.body.data);
    assert.ok("net_balance" in res.body.data);
  });

  it("returns category breakdown", async () => {
    const res = await request("GET", "/api/dashboard/categories", { token: adminToken });
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
  });

  it("returns monthly trends", async () => {
    const res = await request("GET", "/api/dashboard/trends/monthly", { token: adminToken });
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.body.data));
  });

  it("returns full dashboard", async () => {
    const res = await request("GET", "/api/dashboard/full", { token: adminToken });
    assert.strictEqual(res.status, 200);
    assert.ok("summary" in res.body.data);
    assert.ok("category_breakdown" in res.body.data);
    assert.ok("monthly_trends" in res.body.data);
    assert.ok("recent_activity" in res.body.data);
  });
});

// ═══════════════════════════════════════════════════════════════
// VALIDATION TESTS
// ═══════════════════════════════════════════════════════════════
describe("Validation & Error Handling", () => {
  it("returns 404 for unknown routes", async () => {
    const res = await request("GET", "/api/nonexistent");
    assert.strictEqual(res.status, 404);
  });

  it("returns 401 for protected routes without auth", async () => {
    const res = await request("GET", "/api/records");
    assert.strictEqual(res.status, 401);
  });

  it("returns 400 for invalid user creation", async () => {
    const res = await request("POST", "/api/users", {
      token: adminToken,
      body: { username: "ab", email: "bad", password: "12" },
    });
    assert.strictEqual(res.status, 400);
  });
});
