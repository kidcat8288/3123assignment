const { validationResult } = require("express-validator");
const logger = require("../config/logger");
const { removeFile } = require("../utils/files");

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    if (req.file) removeFile(req.file.filename);
    logger.warn(`Validation failed on ${req.method} ${req.originalUrl}`);
    return res.status(400).json({
      status: false,
      message: "Validation failed.",
      // Values are omitted, they may contain passwords
      errors: errors
        .array()
        .map(({ path, msg }) => ({ field: path, message: msg })),
    });
  }
  next();
};

module.exports = validate;
