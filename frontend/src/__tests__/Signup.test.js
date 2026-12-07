import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Signup from "../pages/Signup";
import { signupUser } from "../api/api";

jest.mock("../api/api", () => ({
  ...jest.requireActual("../api/api"),
  signupUser: jest.fn(),
}));

function fill(username, email, password) {
  fireEvent.change(screen.getByLabelText("Username"), { target: { value: username } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
  fireEvent.click(screen.getByRole("button", { name: "Sign up" }));
}

beforeEach(() => {
  render(
    <MemoryRouter>
      <Signup />
    </MemoryRouter>
  );
});

test("checks password rules on the client", () => {
  fill("john", "john@x.com", "short");
  expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument();
  expect(signupUser).not.toHaveBeenCalled();
});

test("shows success after signup", async () => {
  signupUser.mockResolvedValue({ data: {} });
  fill("john", "john@x.com", "Password1");
  expect(await screen.findByText(/Account created/)).toBeInTheDocument();
});

test("shows user already exists", async () => {
  signupUser.mockRejectedValue({ response: { status: 409, data: { message: "Username already exists." } } });
  fill("john", "john@x.com", "Password1");
  expect(await screen.findByText("Username already exists.")).toBeInTheDocument();
});
