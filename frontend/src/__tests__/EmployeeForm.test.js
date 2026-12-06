import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EmployeeForm from "../components/EmployeeForm";

function renderForm(onSubmit) {
  render(
    <MemoryRouter>
      <EmployeeForm onSubmit={onSubmit} submitLabel="Add Employee" />
    </MemoryRouter>
  );
}

beforeEach(() => {
  URL.createObjectURL = jest.fn(() => "blob:preview");
  URL.revokeObjectURL = jest.fn();
});

test("shows validation errors and does not submit", () => {
  const onSubmit = jest.fn();
  renderForm(onSubmit);
  fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));
  expect(screen.getByText("First name is required")).toBeInTheDocument();
  expect(onSubmit).not.toHaveBeenCalled();
});

test("rejects a wrong file type", () => {
  renderForm(jest.fn());
  const file = new File(["hello"], "notes.txt", { type: "text/plain" });
  fireEvent.change(screen.getByLabelText(/Profile picture/), { target: { files: [file] } });
  expect(screen.getByText("Only JPEG, PNG or WebP images are allowed.")).toBeInTheDocument();
});

test("shows a preview and submits form data", () => {
  const onSubmit = jest.fn();
  renderForm(onSubmit);

  const values = {
    "First name": "John",
    "Last name": "Doe",
    Email: "john@x.com",
    Position: "Developer",
    Department: "Engineering",
    "Salary (CAD)": "50000",
    "Date of joining": "2024-01-10",
  };
  for (const label in values) {
    fireEvent.change(screen.getByLabelText(label), { target: { value: values[label] } });
  }
  const file = new File(["img"], "me.png", { type: "image/png" });
  fireEvent.change(screen.getByLabelText(/Profile picture/), { target: { files: [file] } });
  expect(screen.getByAltText("Profile preview").getAttribute("src")).toBe("blob:preview");

  fireEvent.click(screen.getByRole("button", { name: "Add Employee" }));
  expect(onSubmit).toHaveBeenCalledTimes(1);
  const formData = onSubmit.mock.calls[0][0];
  expect(formData.get("first_name")).toBe("John");
  expect(formData.get("profile_picture")).toBe(file);
});
