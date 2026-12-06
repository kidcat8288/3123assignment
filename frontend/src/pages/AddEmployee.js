import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createEmployee, getErrorMessage } from "../api/api";
import EmployeeForm from "../components/EmployeeForm";

function AddEmployee() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData) {
    setError("");
    setLoading(true);
    try {
      await createEmployee(formData);
      navigate("/employees", { state: { message: "Employee added successfully." } });
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <div>
      <h1>Add Employee</h1>
      <EmployeeForm onSubmit={handleSubmit} error={error} loading={loading} submitLabel="Add Employee" />
    </div>
  );
}

export default AddEmployee;
