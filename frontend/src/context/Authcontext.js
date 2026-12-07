import React, { createContext, useState } from "react";

export const AuthContext = createContext();

function getUsername(token) {
  if (!token) return "";
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.username || "";
  } catch (e) {
    return "";
  }
}

export function AuthProvider(props) {
  const [token, setToken] = useState(localStorage.getItem("token"));

  function login(newToken) {
    localStorage.setItem("token", newToken);
    sessionStorage.removeItem("sessionExpired");
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem("token");
    setToken(null);
    window.location.replace("/login");
  }

  const sharedData = {
    token: token,
    username: getUsername(token),
    isAuthenticated: Boolean(token),
    login: login,
    logout: logout,
  };

  return (
    <AuthContext.Provider value={sharedData}>
      {props.children}
    </AuthContext.Provider>
  );
}
