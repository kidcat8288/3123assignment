const crypto = require("crypto");
const multer = require("multer");
const AppError = require("../utils/AppError");
const { UPLOADS_DIR } = require("../utils/files");

const MAX_SIZE = 2 * 1024 * 1024;

const allowedTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: UPLOADS_DIR,
  filename: (req, file, cb) => {
    // original name is never used, only the extension from the mime type
    const name = Date.now() + "-" + crypto.randomUUID() + allowedTypes[file.mimetype];
    cb(null, name);
  },
});

const multerUpload = multer({
  storage: storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    if (allowedTypes[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new AppError(400, "Only JPEG, PNG or WebP images are allowed."));
    }
  },
}).single("profile_picture");

const uploadPicture = (req, res, next) => {
  multerUpload(req, res, (err) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE") {
      return next(new AppError(400, "Image must be 2 MB or smaller."));
    }
    if (err instanceof multer.MulterError) {
      return next(new AppError(400, "Invalid file upload."));
    }
    next(err);
  });
};

module.exports = uploadPicture;
