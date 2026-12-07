import {
  validateSignup,
  validateEmployee,
  validateImage,
  formatSalary,
  formatDate,
} from "../utils";

test("validateSignup finds problems", () => {
  const errors = validateSignup({ username: "a", email: "bad", password: "abcdefgh" });
  expect(errors.username).toBeDefined();
  expect(errors.email).toBe("Invalid email format");
  expect(errors.password).toBe("Password must contain a letter and a number");
});

test("validateSignup accepts good data", () => {
  const errors = validateSignup({ username: "john_1", email: "j@x.com", password: "Password1" });
  expect(errors).toEqual({});
});

test("validateEmployee requires fields and positive salary", () => {
  const errors = validateEmployee({
    first_name: "",
    last_name: "Doe",
    email: "john@x.com",
    position: "Dev",
    department: "IT",
    salary: "-1",
    date_of_joining: "2024-01-01",
  });
  expect(errors.first_name).toBe("First name is required");
  expect(errors.salary).toBe("Salary must be a positive number");
});

test("validateImage checks type and size", () => {
  expect(validateImage({ type: "text/plain", size: 10 })).toMatch(/JPEG/);
  expect(validateImage({ type: "image/png", size: 3 * 1024 * 1024 })).toMatch(/2 MB/);
  expect(validateImage({ type: "image/png", size: 1000 })).toBe("");
});

test("formats salary and date", () => {
  expect(formatSalary(50000)).toContain("50,000");
  expect(formatDate("2024-03-15T00:00:00.000Z")).toContain("2024");
  expect(formatDate("")).toBe("");
});
