const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const {
  app,
  request,
  connect,
  disconnect,
  clearDb,
  createUserAndLogin,
  sampleEmployee,
} = require("./helpers");

before(connect);
after(disconnect);

let tokenA;
let tokenB;

beforeEach(async () => {
  await clearDb();
  tokenA = await createUserAndLogin("usera");
  tokenB = await createUserAndLogin("userb");
});

function createEmployee(token, data) {
  return request(app)
    .post("/api/v1/emp/employees")
    .set("Authorization", "Bearer " + token)
    .send(data || sampleEmployee);
}

test("requires a token", async () => {
  const res = await request(app).get("/api/v1/emp/employees");
  assert.strictEqual(res.status, 401);
});

test("rejects an invalid token", async () => {
  const res = await request(app)
    .get("/api/v1/emp/employees")
    .set("Authorization", "Bearer abc.def.ghi");
  assert.strictEqual(res.status, 401);
});

test("full CRUD flow for the owner", async () => {
  const created = await createEmployee(tokenA);
  assert.strictEqual(created.status, 201);
  const id = created.body.employee._id;

  const list = await request(app)
    .get("/api/v1/emp/employees")
    .set("Authorization", "Bearer " + tokenA);
  assert.strictEqual(list.status, 200);
  assert.strictEqual(list.body.employees.length, 1);

  const one = await request(app)
    .get("/api/v1/emp/employees/" + id)
    .set("Authorization", "Bearer " + tokenA);
  assert.strictEqual(one.status, 200);
  assert.strictEqual(one.body.employee.first_name, "John");

  const updated = await request(app)
    .put("/api/v1/emp/employees/" + id)
    .set("Authorization", "Bearer " + tokenA)
    .send({ position: "Senior Engineer", salary: 95000 });
  assert.strictEqual(updated.status, 200);
  assert.strictEqual(updated.body.employee.position, "Senior Engineer");

  const deleted = await request(app)
    .delete("/api/v1/emp/employees?eid=" + id)
    .set("Authorization", "Bearer " + tokenA);
  assert.strictEqual(deleted.status, 204);
});

test("validation errors give 400", async () => {
  const res = await createEmployee(tokenA, { ...sampleEmployee, salary: -5, email: "x" });
  assert.strictEqual(res.status, 400);
});

test("empty update gives 400", async () => {
  const created = await createEmployee(tokenA);
  const res = await request(app)
    .put("/api/v1/emp/employees/" + created.body.employee._id)
    .set("Authorization", "Bearer " + tokenA)
    .send({});
  assert.strictEqual(res.status, 400);
});

test("invalid and unknown ids", async () => {
  const bad = await request(app)
    .get("/api/v1/emp/employees/123")
    .set("Authorization", "Bearer " + tokenA);
  assert.strictEqual(bad.status, 400);

  const missing = await request(app)
    .get("/api/v1/emp/employees/64b7f0c2a1b2c3d4e5f60718")
    .set("Authorization", "Bearer " + tokenA);
  assert.strictEqual(missing.status, 404);

  const noEid = await request(app)
    .delete("/api/v1/emp/employees")
    .set("Authorization", "Bearer " + tokenA);
  assert.strictEqual(noEid.status, 400);
});

test("user B cannot see or change user A's employee", async () => {
  const created = await createEmployee(tokenA);
  const id = created.body.employee._id;

  const listB = await request(app)
    .get("/api/v1/emp/employees")
    .set("Authorization", "Bearer " + tokenB);
  assert.strictEqual(listB.body.employees.length, 0);

  const getB = await request(app)
    .get("/api/v1/emp/employees/" + id)
    .set("Authorization", "Bearer " + tokenB);
  assert.strictEqual(getB.status, 403);

  const putB = await request(app)
    .put("/api/v1/emp/employees/" + id)
    .set("Authorization", "Bearer " + tokenB)
    .send({ position: "Hacker" });
  assert.strictEqual(putB.status, 403);

  const delB = await request(app)
    .delete("/api/v1/emp/employees?eid=" + id)
    .set("Authorization", "Bearer " + tokenB);
  assert.strictEqual(delB.status, 403);
});
