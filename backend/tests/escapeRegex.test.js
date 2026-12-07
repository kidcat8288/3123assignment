const { test } = require("node:test");
const assert = require("node:assert");
const escapeRegex = require("../src/utils/escapeRegex");

test("escapes regex special characters", () => {
  assert.strictEqual(escapeRegex("a.b*c"), "a\\.b\\*c");
  assert.strictEqual(escapeRegex("(dev)+"), "\\(dev\\)\\+");
});

test("leaves normal text alone", () => {
  assert.strictEqual(escapeRegex("Engineering"), "Engineering");
});
