import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import Login from "../pages/Login";
import { loginUser } from "../api/api";

jest.mock("../api/api", () => ({
  ...jest.requireActual("../api/api"),
  loginUser: jest.fn(),
}));

function renderLogin() {
  render(
    <AuthProvider>
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    </AuthProvider>
  );
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  loginUser.mockReset();
});

test("shows required field errors", () => {
  renderLogin();
  fireEvent.click(screen.getByRole("button", { name: "Login" }));
  expect(screen.getByText("Username or email is required")).toBeInTheDocument();
  expect(screen.getByText("Password is required")).toBeInTheDocument();
  expect(loginUser).not.toHaveBeenCalled();
});

test("sends email login and stores token", async () => {
  loginUser.mockResolvedValue({ data: { token: "abc.eyJ1c2VybmFtZSI6ImpvaG4ifQ.def" } });
  renderLogin();
  fireEvent.change(screen.getByLabelText("Username or email"), { target: { value: "john@x.com" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "Password1" } });
  fireEvent.click(screen.getByRole("button", { name: "Login" }));

  await waitFor(() => expect(localStorage.getItem("token")).toBe("abc.eyJ1c2VybmFtZSI6ImpvaG4ifQ.def"));
  expect(loginUser).toHaveBeenCalledWith({ email: "john@x.com", password: "Password1" });
});

test("shows backend error", async () => {
  loginUser.mockRejectedValue({
    response: { status: 401, data: { message: "Invalid username/email or password." } },
  });
  renderLogin();
  fireEvent.change(screen.getByLabelText("Username or email"), { target: { value: "john" } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrong" } });
  fireEvent.click(screen.getByRole("button", { name: "Login" }));

  expect(await screen.findByText("Invalid username/email or password.")).toBeInTheDocument();
});

test("shows session expired message", () => {
  sessionStorage.setItem("sessionExpired", "yes");
  renderLogin();
  expect(screen.getByText(/session has expired/)).toBeInTheDocument();
});
