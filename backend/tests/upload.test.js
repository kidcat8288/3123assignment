const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const {
  app,
  request,
  connect,
  disconnect,
  clearDb,
  createUserAndLogin,
  sampleEmployee,
} = require("./helpers");

const UPLOADS = path.join(__dirname, "..", "uploads");
const pngBytes = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

before(connect);
after(disconnect);

let token;

beforeEach(async () => {
  await clearDb();
  token = await createUserAndLogin("uploader");
});

function postWithFile(fileBuffer, fileName, contentType) {
  const req = request(app)
    .post("/api/v1/emp/employees")
    .set("Authorization", "Bearer " + token);
  for (const key in sampleEmployee) {
    req.field(key, String(sampleEmployee[key]));
  }
  return req.attach("profile_picture", fileBuffer, { filename: fileName, contentType });
}

const wait = () => new Promise((r) => setTimeout(r, 100));

test("uploads a picture, serves it and removes it on delete", async () => {
  const res = await postWithFile(pngBytes, "face.png", "image/png");
  assert.strictEqual(res.status, 201);
  const picture = res.body.employee.profile_picture;
  assert.match(picture, /^\/uploads\/.+\.png$/);
  assert.ok(!picture.includes("face"));

  const served = await request(app).get(picture);
  assert.strictEqual(served.status, 200);

  const filePath = path.join(UPLOADS, path.basename(picture));
  assert.ok(fs.existsSync(filePath));

  await request(app)
    .delete("/api/v1/emp/employees?eid=" + res.body.employee._id)
    .set("Authorization", "Bearer " + token);
  await wait();
  assert.ok(!fs.existsSync(filePath));
});

test("replaces the picture on update", async () => {
  const created = await postWithFile(pngBytes, "a.png", "image/png");
  const oldPicture = created.body.employee.profile_picture;

  const res = await request(app)
    .put("/api/v1/emp/employees/" + created.body.employee._id)
    .set("Authorization", "Bearer " + token)
    .attach("profile_picture", pngBytes, { filename: "b.png", contentType: "image/png" });
  assert.strictEqual(res.status, 200);
  assert.notStrictEqual(res.body.employee.profile_picture, oldPicture);

  await wait();
  assert.ok(!fs.existsSync(path.join(UPLOADS, path.basename(oldPicture))));

  await request(app)
    .delete("/api/v1/emp/employees?eid=" + created.body.employee._id)
    .set("Authorization", "Bearer " + token);
});

test("rejects a non-image file", async () => {
  const res = await postWithFile(Buffer.from("hello"), "notes.txt", "text/plain");
  assert.strictEqual(res.status, 400);
  assert.match(res.body.message, /JPEG, PNG or WebP/);
});

test("rejects a file bigger than 2 MB", async () => {
  const big = Buffer.alloc(2 * 1024 * 1024 + 10);
  const res = await postWithFile(big, "big.png", "image/png");
  assert.strictEqual(res.status, 400);
  assert.match(res.body.message, /2 MB/);
});

test("removes the uploaded file when validation fails", async () => {
  const before = fs.readdirSync(UPLOADS).length;
  const res = await request(app)
    .post("/api/v1/emp/employees")
    .set("Authorization", "Bearer " + token)
    .field("first_name", "OnlyName")
    .attach("profile_picture", pngBytes, { filename: "c.png", contentType: "image/png" });
  assert.strictEqual(res.status, 400);
  await wait();
  assert.strictEqual(fs.readdirSync(UPLOADS).length, before);
});
