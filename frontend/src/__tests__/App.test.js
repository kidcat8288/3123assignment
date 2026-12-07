import { render, screen } from "@testing-library/react";
import App from "../App";
import { getEmployees } from "../api/api";

jest.mock("../api/api", () => ({
  ...jest.requireActual("../api/api"),
  getEmployees: jest.fn(),
}));

beforeEach(() => {
  localStorage.clear();
});

test("redirects to login when not logged in", () => {
  window.history.pushState({}, "", "/employees");
  render(<App />);
  expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
  expect(window.location.pathname).toBe("/login");
});

test("logged in user sees employees and logout button", async () => {
  getEmployees.mockResolvedValue({ data: { employees: [] } });
  localStorage.setItem("token", "abc.eyJ1c2VybmFtZSI6ImpvaG4ifQ.def");
  window.history.pushState({}, "", "/login");
  render(<App />);
  expect(await screen.findByRole("heading", { name: "Employees" })).toBeInTheDocument();
  expect(screen.getByText("Hi, john")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Logout" })).toBeInTheDocument();
});

test("unknown url shows not found page", () => {
  window.history.pushState({}, "", "/something/else");
  render(<App />);
  expect(screen.getByText("404 - Page not found")).toBeInTheDocument();
});
