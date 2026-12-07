import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { getEmployees, searchEmployees, deleteEmployee, getErrorMessage } from "../api/api";
import { formatSalary, formatDate } from "../utils";
import Avatar from "../components/Avatar";

function EmployeeList() {
  const location = useLocation();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState(location.state ? location.state.message : "");
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [isSearch, setIsSearch] = useState(false);

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const response = await getEmployees();
      setEmployees(response.data.employees);
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSearch(e) {
    e.preventDefault();
    setMessage("");
    if (!department.trim() && !position.trim()) {
      setError("Enter a department or a position to search.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await searchEmployees(department.trim(), position.trim());
      setEmployees(response.data.employees);
      setIsSearch(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setLoading(false);
  }

  function handleClear() {
    setDepartment("");
    setPosition("");
    setIsSearch(false);
    setMessage("");
    loadAll();
  }

  async function handleDelete(employee) {
    const name = employee.first_name + " " + employee.last_name;
    if (!window.confirm("Are you sure you want to delete " + name + "?")) return;

    try {
      await deleteEmployee(employee._id);
      setEmployees(employees.filter((e) => e._id !== employee._id));
      setMessage(name + " was deleted.");
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  let content;
  if (loading) {
    content = <p className="muted">Loading employees...</p>;
  } else if (employees.length === 0) {
    content = (
      <p className="empty">
        {isSearch ? "No employees match your search." : "No employees yet. "}
        {!isSearch && <Link to="/employees/add">Add your first employee</Link>}
      </p>
    );
  } else {
    content = (
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Picture</th>
              <th>Name</th>
              <th>Position</th>
              <th>Department</th>
              <th>Salary</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp._id}>
                <td>
                  <Avatar picture={emp.profile_picture} name={emp.first_name} />
                </td>
                <td>{emp.first_name} {emp.last_name}</td>
                <td>{emp.position}</td>
                <td>{emp.department}</td>
                <td>{formatSalary(emp.salary)}</td>
                <td>{formatDate(emp.date_of_joining)}</td>
                <td className="actions">
                  <Link to={"/employees/" + emp._id} className="btn btn-small">View</Link>
                  <Link to={"/employees/" + emp._id + "/edit"} className="btn btn-small btn-light">Edit</Link>
                  <button className="btn btn-small btn-danger" onClick={() => handleDelete(emp)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Employees</h1>
        <Link to="/employees/add" className="btn">+ Add Employee</Link>
      </div>

      <form className="search card" onSubmit={handleSearch}>
        <div className="form-group">
          <label htmlFor="department">Department</label>
          <input id="department" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Engineering" />
        </div>
        <div className="form-group">
          <label htmlFor="position">Position</label>
          <input id="position" value={position} onChange={(e) => setPosition(e.target.value)} placeholder="e.g. Developer" />
        </div>
        <button type="submit" className="btn">Search</button>
        <button type="button" className="btn btn-light" onClick={handleClear}>Clear</button>
      </form>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}
      {content}
    </div>
  );
}

export default EmployeeList;
