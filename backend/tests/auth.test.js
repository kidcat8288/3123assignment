const { describe, test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const { app, request, connect, disconnect, clearDb } = require("./helpers");

before(connect);
after(disconnect);
beforeEach(clearDb);

const user = { username: "alice", email: "alice@test.com", password: "Password1" };

describe("POST /api/v1/user/signup", () => {
  test("creates a user", async () => {
    const res = await request(app).post("/api/v1/user/signup").send(user);
    assert.strictEqual(res.status, 201);
    assert.ok(res.body.user_id);
  });

  test("rejects duplicate username", async () => {
    await request(app).post("/api/v1/user/signup").send(user);
    const res = await request(app)
      .post("/api/v1/user/signup")
      .send({ ...user, email: "other@test.com" });
    assert.strictEqual(res.status, 409);
  });

  test("rejects duplicate email", async () => {
    await request(app).post("/api/v1/user/signup").send(user);
    const res = await request(app)
      .post("/api/v1/user/signup")
      .send({ ...user, username: "alice2" });
    assert.strictEqual(res.status, 409);
    assert.match(res.body.message, /Email/);
  });

  test("rejects invalid email and weak password", async () => {
    const res = await request(app)
      .post("/api/v1/user/signup")
      .send({ username: "bob", email: "bad-email", password: "short" });
    assert.strictEqual(res.status, 400);
    assert.ok(res.body.errors.length > 0);
  });

  test("rejects malformed json", async () => {
    const res = await request(app)
      .post("/api/v1/user/signup")
      .set("Content-Type", "application/json")
      .send("{bad json");
    assert.strictEqual(res.status, 400);
  });
});

describe("POST /api/v1/user/login", () => {
  beforeEach(async () => {
    await request(app).post("/api/v1/user/signup").send(user);
  });

  test("logs in with username", async () => {
    const res = await request(app)
      .post("/api/v1/user/login")
      .send({ username: "alice", password: "Password1" });
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.token);
  });

  test("logs in with email", async () => {
    const res = await request(app)
      .post("/api/v1/user/login")
      .send({ email: "alice@test.com", password: "Password1" });
    assert.strictEqual(res.status, 200);
  });

  test("wrong password gives 401", async () => {
    const res = await request(app)
      .post("/api/v1/user/login")
      .send({ username: "alice", password: "Wrong1234" });
    assert.strictEqual(res.status, 401);
  });

  test("missing credentials gives 400", async () => {
    const res = await request(app).post("/api/v1/user/login").send({});
    assert.strictEqual(res.status, 400);
  });

  test("too many failed logins gives 429", async () => {
    let res;
    for (let i = 0; i < 11; i++) {
      res = await request(app)
        .post("/api/v1/user/login")
        .send({ username: "alice", password: "Wrong1234" });
    }
    assert.strictEqual(res.status, 429);
    assert.match(res.body.message, /Too many/);
  });
});

describe("misc", () => {
  test("health check works", async () => {
    const res = await request(app).get("/health");
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, "ok");
  });

  test("unknown route gives 404", async () => {
    const res = await request(app).get("/api/v1/nothing");
    assert.strictEqual(res.status, 404);
  });

  test("cors allows only the frontend origin", async () => {
    const res = await request(app)
      .get("/health")
      .set("Origin", "http://localhost:3000");
    assert.strictEqual(res.headers["access-control-allow-origin"], "http://localhost:3000");
  });
});
