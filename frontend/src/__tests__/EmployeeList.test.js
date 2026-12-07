import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EmployeeList from "../pages/EmployeeList";
import { getEmployees, searchEmployees, deleteEmployee } from "../api/api";

jest.mock("../api/api", () => ({
  ...jest.requireActual("../api/api"),
  getEmployees: jest.fn(),
  searchEmployees: jest.fn(),
  deleteEmployee: jest.fn(),
}));

const john = {
  _id: "1",
  first_name: "John",
  last_name: "Doe",
  position: "Developer",
  department: "Engineering",
  salary: 90000,
  date_of_joining: "2023-08-01T00:00:00.000Z",
  profile_picture: "",
};
const mary = { ...john, _id: "2", first_name: "Mary", department: "Sales", position: "Manager" };

function renderList() {
  render(
    <MemoryRouter>
      <EmployeeList />
    </MemoryRouter>
  );
}

beforeEach(() => {
  jest.resetAllMocks();
});

test("shows employees in a table", async () => {
  getEmployees.mockResolvedValue({ data: { employees: [john, mary] } });
  renderList();
  expect(screen.getByText("Loading employees...")).toBeInTheDocument();
  expect(await screen.findByText("John Doe")).toBeInTheDocument();
  expect(screen.getByText("Mary Doe")).toBeInTheDocument();
  expect(screen.getAllByText(/90,000/).length).toBe(2);
});

test("shows empty state", async () => {
  getEmployees.mockResolvedValue({ data: { employees: [] } });
  renderList();
  expect(await screen.findByText(/No employees yet/)).toBeInTheDocument();
});

test("shows error state", async () => {
  getEmployees.mockRejectedValue({});
  renderList();
  expect(await screen.findByText(/Cannot reach the server/)).toBeInTheDocument();
});

test("searches through the api and clears", async () => {
  getEmployees.mockResolvedValue({ data: { employees: [john, mary] } });
  searchEmployees.mockResolvedValue({ data: { employees: [mary] } });
  renderList();
  await screen.findByText("John Doe");

  fireEvent.change(screen.getByLabelText("Department"), { target: { value: "sales" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));

  await waitFor(() => expect(screen.queryByText("John Doe")).not.toBeInTheDocument());
  expect(searchEmployees).toHaveBeenCalledWith("sales", "");

  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(await screen.findByText("John Doe")).toBeInTheDocument();
  expect(screen.getByLabelText("Department").value).toBe("");
});

test("search with no match", async () => {
  getEmployees.mockResolvedValue({ data: { employees: [john] } });
  searchEmployees.mockResolvedValue({ data: { employees: [] } });
  renderList();
  await screen.findByText("John Doe");

  fireEvent.change(screen.getByLabelText("Position"), { target: { value: "pilot" } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  expect(await screen.findByText("No employees match your search.")).toBeInTheDocument();
});

test("deletes after confirmation", async () => {
  getEmployees.mockResolvedValue({ data: { employees: [john] } });
  deleteEmployee.mockResolvedValue({});
  window.confirm = jest.fn(() => true);
  renderList();
  await screen.findByText("John Doe");

  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(await screen.findByText("John Doe was deleted.")).toBeInTheDocument();
  expect(deleteEmployee).toHaveBeenCalledWith("1");
});

test("does not delete when cancelled", async () => {
  getEmployees.mockResolvedValue({ data: { employees: [john] } });
  window.confirm = jest.fn(() => false);
  renderList();
  await screen.findByText("John Doe");

  fireEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(deleteEmployee).not.toHaveBeenCalled();
});
