import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { imageUrl } from "../api/api";
import { validateEmployee, validateImage } from "../utils";

const emptyEmployee = {
  first_name: "",
  last_name: "",
  email: "",
  position: "",
  department: "",
  salary: "",
  date_of_joining: "",
};

const fields = [
  { name: "first_name", label: "First name", type: "text" },
  { name: "last_name", label: "Last name", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "position", label: "Position", type: "text" },
  { name: "department", label: "Department", type: "text" },
  { name: "salary", label: "Salary (CAD)", type: "number" },
  { name: "date_of_joining", label: "Date of joining", type: "date" },
];

function EmployeeForm(props) {
  const [form, setForm] = useState(props.initialValues || emptyEmployee);
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [fileError, setFileError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleFile(e) {
    const selected = e.target.files[0];
    setFileError("");
    setFile(null);
    setPreview("");
    if (!selected) return;

    const error = validateImage(selected);
    if (error) {
      setFileError(error);
      e.target.value = "";
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validateEmployee(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const formData = new FormData();
    for (const key in emptyEmployee) {
      formData.append(key, String(form[key]).trim());
    }
    if (file) {
      formData.append("profile_picture", file);
    }
    props.onSubmit(formData);
  }

  let currentPicture = "";
  if (preview) {
    currentPicture = preview;
  } else if (props.currentPicture) {
    currentPicture = imageUrl(props.currentPicture);
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        {fields.map((field) => (
          <div className="form-group" key={field.name}>
            <label htmlFor={field.name}>{field.label}</label>
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              value={form[field.name]}
              onChange={handleChange}
              min={field.type === "number" ? "1" : undefined}
            />
            {errors[field.name] && <p className="field-error">{errors[field.name]}</p>}
          </div>
        ))}
      </div>

      <div className="form-group">
        <label htmlFor="profile_picture">Profile picture (JPEG, PNG or WebP, max 2 MB)</label>
        <input
          id="profile_picture"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFile}
        />
        {fileError && <p className="field-error">{fileError}</p>}
        <img
          className="avatar avatar-large"
          src={currentPicture || "/placeholder.svg"}
          alt="Profile preview"
        />
      </div>

      {props.error && <p className="alert alert-error">{props.error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn" disabled={props.loading}>
          {props.loading ? "Saving..." : props.submitLabel}
        </button>
        <Link to="/employees" className="btn btn-light">
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default EmployeeForm;
