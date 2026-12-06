const Employee = require("../models/Employee");
const AppError = require("../utils/AppError");
const logger = require("../config/logger");
const escapeRegex = require("../utils/escapeRegex");
const { removeFile } = require("../utils/files");

// Every query also filters by owner, so other users' employees never match

// 403 if it belongs to another user, otherwise 404
async function throwNotFoundOrForbidden(eid, userId) {
  const exists = await Employee.exists({ _id: eid });
  if (exists) {
    logger.warn(
      `Authorization failure: user ${userId} tried to access employee ${eid}`,
    );
    throw new AppError(403, "You do not have access to this employee.");
  }
  throw new AppError(404, "Employee not found.");
}

async function getAllEmployeesByOwner(userId) {
  return Employee.find({ user: userId }).sort({ created_at: -1 });
}

async function searchEmployees(userId, department, position) {
  const filter = { user: userId };
  if (department) {
    filter.department = { $regex: escapeRegex(department), $options: "i" };
  }
  if (position) {
    filter.position = { $regex: escapeRegex(position), $options: "i" };
  }
  return Employee.find(filter).sort({ created_at: -1 });
}

async function getEmployeeById(eid, userId) {
  const employee = await Employee.findOne({ _id: eid, user: userId });
  if (!employee) await throwNotFoundOrForbidden(eid, userId);
  return employee;
}

async function createEmployee(userId, employeeData) {
  const employee = new Employee({ ...employeeData, user: userId });
  await employee.save();
  return employee;
}

async function updateEmployee(eid, userId, updates) {
  // Owner can never be changed
  delete updates.user;

  const employee = await getEmployeeById(eid, userId);
  const oldPicture = employee.profile_picture;

  Object.assign(employee, updates);
  await employee.save();

  if (updates.profile_picture && oldPicture) {
    removeFile(oldPicture);
  }
  return employee;
}

async function deleteEmployee(eid, userId) {
  const employee = await getEmployeeById(eid, userId);
  await employee.deleteOne();
  removeFile(employee.profile_picture);
}

module.exports = {
  getAllEmployeesByOwner,
  searchEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
