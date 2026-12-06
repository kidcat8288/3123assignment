import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { loginUser, getErrorMessage } from "../api/api";

function Login() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const sessionExpired = sessionStorage.getItem("sessionExpired") === "yes";

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const newErrors = {};
    if (!identifier.trim()) newErrors.identifier = "Username or email is required";
    if (!password) newErrors.password = "Password is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const data = { password: password };
    if (identifier.includes("@")) {
      data.email = identifier.trim();
    } else {
      data.username = identifier.trim();
    }

    setLoading(true);
    try {
      const response = await loginUser(data);
      auth.login(response.data.token);
      navigate("/employees");
    } catch (err) {
      setServerError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="card form" onSubmit={handleSubmit} noValidate>
        <h1>Login</h1>
        {sessionExpired && (
          <p className="alert alert-info">Your session has expired. Please log in again.</p>
        )}

        <div className="form-group">
          <label htmlFor="identifier">Username or email</label>
          <input
            id="identifier"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
          />
          {errors.identifier && <p className="field-error">{errors.identifier}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        {serverError && <p className="alert alert-error">{serverError}</p>}

        <button type="submit" className="btn btn-block" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
        <p className="muted">
          No account? <Link to="/signup">Sign up</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
