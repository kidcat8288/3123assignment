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

  const add = (token, data) =>
    request(app)
      .post("/api/v1/emp/employees")
      .set("Authorization", "Bearer " + token)
      .send({ ...sampleEmployee, ...data });

  await add(tokenA, { department: "Engineering", position: "Developer" });
  await add(tokenA, { department: "Sales", position: "Manager" });
  await add(tokenB, { department: "Engineering", position: "Developer" });
});

function search(token, query) {
  return request(app)
    .get("/api/v1/emp/employees/search")
    .query(query)
    .set("Authorization", "Bearer " + token);
}

test("returns only the owner's employees", async () => {
  const res = await search(tokenA, { department: "Engineering" });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.employees.length, 1);
});

test("is case-insensitive and partial", async () => {
  const res = await search(tokenA, { department: "engin", position: "DEV" });
  assert.strictEqual(res.body.employees.length, 1);
});

test("returns empty array when nothing matches", async () => {
  const res = await search(tokenA, { position: "Pilot" });
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body.employees, []);
});

test("special regex characters are treated as text", async () => {
  const res = await search(tokenA, { department: ".*" });
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body.employees, []);
});

test("requires at least one parameter", async () => {
  const res = await search(tokenA, {});
  assert.strictEqual(res.status, 400);
});

test("requires a token", async () => {
  const res = await request(app).get("/api/v1/emp/employees/search?department=Sales");
  assert.strictEqual(res.status, 401);
});
