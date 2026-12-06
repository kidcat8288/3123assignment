import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { getEmployeeById, updateEmployee, getErrorMessage } from "../api/api";
import EmployeeForm from "../components/EmployeeForm";

function EditEmployee() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getEmployeeById(id)
      .then((response) => setEmployee(response.data.employee))
      .catch((err) => setLoadError(getErrorMessage(err)));
  }, [id]);

  async function handleSubmit(formData) {
    setError("");
    setLoading(true);
    try {
      await updateEmployee(id, formData);
      navigate("/employees", { state: { message: "Employee updated successfully." } });
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  if (loadError) {
    return (
      <div>
        <p className="alert alert-error">{loadError}</p>
        <Link to="/employees">Back to employees</Link>
      </div>
    );
  }
  if (!employee) {
    return <p className="muted">Loading employee...</p>;
  }

  const initialValues = {
    first_name: employee.first_name,
    last_name: employee.last_name,
    email: employee.email,
    position: employee.position,
    department: employee.department,
    salary: employee.salary,
    date_of_joining: employee.date_of_joining.slice(0, 10),
  };

  return (
    <div>
      <h1>Edit Employee</h1>
      <EmployeeForm
        initialValues={initialValues}
        currentPicture={employee.profile_picture}
        onSubmit={handleSubmit}
        error={error}
        loading={loading}
        submitLabel="Save Changes"
      />
    </div>
  );
}

export default EditEmployee;
