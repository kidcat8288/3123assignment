const express = require("express");
const router = express.Router();

const authenticateToken = require("../middlewares/authMiddleware");
const uploadPicture = require("../middlewares/upload");
const validate = require("../middlewares/validate");
const {
  createEmployeeValidator,
  updateEmployeeValidator,
  eidParamValidator,
  eidQueryValidator,
  searchValidator,
} = require("../validators/employeeValidator");
const employeeController = require("../controllers/employeeController");

router.use(authenticateToken);

router.get("/employees", employeeController.getEmployeesByOwner);

// must stay above /employees/:eid or "search" is read as an id
router.get(
  "/employees/search",
  searchValidator,
  validate,
  employeeController.searchEmployees,
);

router.post(
  "/employees",
  uploadPicture,
  createEmployeeValidator,
  validate,
  employeeController.createEmployee,
);

router.get(
  "/employees/:eid",
  eidParamValidator,
  validate,
  employeeController.getEmployee,
);
router.put(
  "/employees/:eid",
  uploadPicture,
  updateEmployeeValidator,
  validate,
  employeeController.updateEmployee,
);
router.delete(
  "/employees",
  eidQueryValidator,
  validate,
  employeeController.deleteEmployee,
);

module.exports = router;
