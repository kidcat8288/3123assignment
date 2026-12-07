const fs = require("fs");
const path = require("path");

const UPLOADS_DIR = path.join(__dirname, "..", "..", "uploads");

function removeFile(publicPath) {
  if (!publicPath) return;
  const fileName = path.basename(publicPath);
  fs.unlink(path.join(UPLOADS_DIR, fileName), () => {});
}

module.exports = { UPLOADS_DIR, removeFile };
