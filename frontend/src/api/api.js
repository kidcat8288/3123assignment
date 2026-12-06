import axios from "axios";

const API_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api/v1";
const SERVER_URL = API_URL.replace("/api/v1", "");

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use(function (config) {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = "Bearer " + token;
  }
  return config;
});

api.interceptors.response.use(
  function (response) {
    return response;
  },
  function (error) {
    const isLogin = error.config && error.config.url === "/user/login";
    if (error.response && error.response.status === 401 && !isLogin) {
      localStorage.removeItem("token");
      sessionStorage.setItem("sessionExpired", "yes");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export function getErrorMessage(error) {
  if (!error.response) {
    return "Cannot reach the server. Please check your connection and try again.";
  }

  const status = error.response.status;
  const data = error.response.data || {};

  if (status === 429) {
    return data.message || "Too many requests. Please wait and try again later.";
  }
  if (data.errors && data.errors.length > 0) {
    return data.errors.map((e) => e.message).join(". ");
  }
  if (data.message) {
    return data.message;
  }
  if (status >= 500) {
    return "Server error. Please try again later.";
  }
  return "Something went wrong.";
}

export function imageUrl(path) {
  if (!path) return "/placeholder.svg";
  return SERVER_URL + path;
}

export function signupUser(userData) {
  return api.post("/user/signup", userData);
}

export function loginUser(loginData) {
  return api.post("/user/login", loginData);
}

export function getEmployees() {
  return api.get("/emp/employees");
}

export function searchEmployees(department, position) {
  const params = {};
  if (department) params.department = department;
  if (position) params.position = position;
  return api.get("/emp/employees/search", { params: params });
}

export function getEmployeeById(id) {
  return api.get("/emp/employees/" + id);
}

export function createEmployee(formData) {
  return api.post("/emp/employees", formData);
}

export function updateEmployee(id, formData) {
  return api.put("/emp/employees/" + id, formData);
}

export function deleteEmployee(id) {
  return api.delete("/emp/employees", {
    params: { eid: id },
  });
}

export default api;
