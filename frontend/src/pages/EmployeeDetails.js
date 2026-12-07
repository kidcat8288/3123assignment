import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { getEmployeeById, getErrorMessage } from "../api/api";
import { formatSalary, formatDate } from "../utils";
import Avatar from "../components/Avatar";

function EmployeeDetails() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getEmployeeById(id)
      .then((response) => setEmployee(response.data.employee))
      .catch((err) => setError(getErrorMessage(err)));
  }, [id]);

  if (error) {
    return (
      <div>
        <p className="alert alert-error">{error}</p>
        <Link to="/employees">Back to employees</Link>
      </div>
    );
  }
  if (!employee) {
    return <p className="muted">Loading employee...</p>;
  }

  return (
    <div className="card details">
      <Avatar picture={employee.profile_picture} name={employee.first_name} large />
      <div>
        <h1>{employee.first_name} {employee.last_name}</h1>
        <dl>
          <dt>Email</dt>
          <dd>{employee.email}</dd>
          <dt>Position</dt>
          <dd>{employee.position}</dd>
          <dt>Department</dt>
          <dd>{employee.department}</dd>
          <dt>Salary</dt>
          <dd>{formatSalary(employee.salary)}</dd>
          <dt>Date of joining</dt>
          <dd>{formatDate(employee.date_of_joining)}</dd>
          <dt>Created</dt>
          <dd>{formatDate(employee.created_at)}</dd>
        </dl>
        <div className="form-actions">
          <Link to={"/employees/" + employee._id + "/edit"} className="btn">Edit</Link>
          <Link to="/employees" className="btn btn-light">Back</Link>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDetails;
