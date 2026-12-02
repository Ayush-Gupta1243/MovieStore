const fs = require('fs');
const path = require('path');
const multer = require('multer');

const uploadRoot = process.env.UPLOADS_DIR || path.resolve(__dirname, '../../uploads');

const storage = (folder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const destination = path.join(uploadRoot, folder);
      try {
        fs.mkdirSync(destination, { recursive: true });
        cb(null, destination);
      } catch (error) {
        cb(error);
      }
    },
    filename: (req, file, cb) => {
      const safeName = path.basename(file.originalname).replace(/[^a-zA-Z0-9._-]/g, '_');
      cb(null, `${Date.now()}-${safeName}`);
    },
  });

const upload = (folder) =>
  multer({
    storage: storage(folder),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const allowedTypes = ['image/png', 'image/jpg', 'image/jpeg', 'image/webp'];
      if (allowedTypes.includes(file.mimetype)) {
        return cb(null, true);
      }
      return cb(new Error('Only PNG, JPG, JPEG, and WEBP images are allowed.'));
    },
  });

module.exports = upload;
