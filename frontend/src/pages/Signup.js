import { useState } from "react";
import { Link } from "react-router-dom";
import { signupUser, getErrorMessage } from "../api/api";
import { validateSignup } from "../utils";

function Signup() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setSuccess("");

    const validationErrors = validateSignup(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);
    try {
      await signupUser({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      setSuccess("Account created! You can now log in.");
      setForm({ username: "", email: "", password: "" });
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
    setLoading(false);
  }

  return (
    <div className="auth-page">
      <form className="card form" onSubmit={handleSubmit} noValidate>
        <h1>Sign up</h1>

        <div className="form-group">
          <label htmlFor="username">Username</label>
          <input id="username" name="username" value={form.username} onChange={handleChange} />
          {errors.username && <p className="field-error">{errors.username}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            autoComplete="new-password"
          />
          <small className="muted">At least 8 characters, with a letter and a number.</small>
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        {serverError && <p className="alert alert-error">{serverError}</p>}
        {success && (
          <p className="alert alert-success">
            {success} <Link to="/login">Go to login</Link>
          </p>
        )}

        <button type="submit" className="btn btn-block" disabled={loading}>
          {loading ? "Creating account..." : "Sign up"}
        </button>
        <p className="muted">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}

export default Signup;
