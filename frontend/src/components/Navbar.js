import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Navbar() {
  const auth = useContext(AuthContext);

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        Employee Manager
      </Link>
      <div className="nav-links">
        {auth.isAuthenticated ? (
          <>
            <Link to="/employees">Employees</Link>
            <Link to="/employees/add">Add Employee</Link>
            <span className="nav-user">Hi, {auth.username}</span>
            <button className="btn btn-light" onClick={auth.logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Signup</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
