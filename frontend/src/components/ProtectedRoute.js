import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export function ProtectedRoute(props) {
  const auth = useContext(AuthContext);
  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return props.children;
}

export function PublicRoute(props) {
  const auth = useContext(AuthContext);
  if (auth.isAuthenticated) {
    return <Navigate to="/employees" replace />;
  }
  return props.children;
}
