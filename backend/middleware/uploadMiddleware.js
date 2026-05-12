const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../public/uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|gif|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (mimetype && extname) return cb(null, true);
    cb(new Error('Images Only!'));
  },
});

// Wrap single() to write the buffer to disk after multer processes it
function singleImageUpload(fieldName) {
  const multerMiddleware = upload.single(fieldName);
  return function (req, res, next) {
    multerMiddleware(req, res, function (err) {
      if (err) return next(err);
      if (req.file) {
        const filename = req.file.fieldname + '-' + Date.now() + path.extname(req.file.originalname);
        const filepath = path.join(uploadDir, filename);
        fs.writeFile(filepath, req.file.buffer, (writeErr) => {
          if (writeErr) return next(writeErr);
          req.file.filename = filename;
          next();
        });
      } else {
        next();
      }
    });
  };
}

module.exports = { single: (field) => singleImageUpload(field) };
