import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";

// when user press Back after logout the browser can restore the old page from cache
window.addEventListener("pageshow", function (e) {
  if (e.persisted && !localStorage.getItem("token")) {
    window.location.reload();
  }
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
