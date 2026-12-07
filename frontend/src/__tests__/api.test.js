import { getErrorMessage, imageUrl } from "../api/api";

test("network error message", () => {
  expect(getErrorMessage({})).toMatch(/Cannot reach the server/);
});

test("rate limit message", () => {
  const err = { response: { status: 429, data: { message: "Too many failed login attempts." } } };
  expect(getErrorMessage(err)).toBe("Too many failed login attempts.");
});

test("validation errors are joined", () => {
  const err = {
    response: {
      status: 400,
      data: { message: "Validation failed.", errors: [{ message: "A" }, { message: "B" }] },
    },
  };
  expect(getErrorMessage(err)).toBe("A. B");
});

test("uses backend message", () => {
  const err = { response: { status: 409, data: { message: "Username already exists." } } };
  expect(getErrorMessage(err)).toBe("Username already exists.");
});

test("server error without message", () => {
  expect(getErrorMessage({ response: { status: 500 } })).toMatch(/Server error/);
});

test("imageUrl gives placeholder when empty", () => {
  expect(imageUrl("")).toBe("/placeholder.svg");
  expect(imageUrl("/uploads/a.png")).toBe("http://localhost:5000/uploads/a.png");
});
