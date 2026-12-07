export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MAX_FILE_SIZE = 2 * 1024 * 1024;
export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validateSignup(form) {
  const errors = {};
  if (!form.username.trim()) {
    errors.username = "Username is required";
  } else if (!/^[a-zA-Z0-9_]{3,30}$/.test(form.username.trim())) {
    errors.username = "Username must be 3-30 letters, numbers or underscores";
  }
  if (!form.email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(form.email.trim())) {
    errors.email = "Invalid email format";
  }
  if (!form.password) {
    errors.password = "Password is required";
  } else if (form.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
    errors.password = "Password must contain a letter and a number";
  }
  return errors;
}

export function validateEmployee(form) {
  const errors = {};
  const required = {
    first_name: "First name",
    last_name: "Last name",
    email: "Email",
    position: "Position",
    department: "Department",
    salary: "Salary",
    date_of_joining: "Date of joining",
  };
  for (const key in required) {
    if (!String(form[key]).trim()) {
      errors[key] = required[key] + " is required";
    }
  }
  if (!errors.email && !EMAIL_REGEX.test(form.email.trim())) {
    errors.email = "Invalid email format";
  }
  if (!errors.salary && !(Number(form.salary) > 0)) {
    errors.salary = "Salary must be a positive number";
  }
  return errors;
}

export function validateImage(file) {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Only JPEG, PNG or WebP images are allowed.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "Image must be 2 MB or smaller.";
  }
  return "";
}

export function formatSalary(salary) {
  return Number(salary).toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
  });
}

export function formatDate(date) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
