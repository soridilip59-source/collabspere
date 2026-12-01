import path from 'path';
import multer from 'multer';

const ALLOWED_EXTENSIONS = new Set([
  '.js',
  '.py',
  '.html',
  '.css',
  '.json',
  '.md',
  '.txt',
  '.png',
  '.jpg',
  '.jpeg',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    const err = new Error(
      `Unsupported file type (${ext || 'unknown'}). Allowed: ${Array.from(ALLOWED_EXTENSIONS).join(', ')}`
    );
    err.statusCode = 400;
    return cb(err);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
});

export default upload;
