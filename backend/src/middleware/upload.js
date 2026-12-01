import path from 'node:path';
import multer from 'multer';

export const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const ALLOWED_IMAGE_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
]);

export function getMaxUploadBytes() {
  const mb = Number(process.env.MAX_UPLOAD_MB) || 5;
  return Math.max(1, mb) * 1024 * 1024;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: getMaxUploadBytes(),
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const mimeOk = ALLOWED_IMAGE_MIMES.has((file.mimetype || '').toLowerCase());
    const extOk = ALLOWED_IMAGE_EXTENSIONS.has(ext);

    if (!mimeOk || !extOk) {
      const err = new Error(
        'Invalid image file. Only JPG, PNG, WEBP, and GIF images are accepted.'
      );
      err.statusCode = 400;
      return cb(err);
    }

    return cb(null, true);
  },
});

/**
 * Express middleware that handles single photo upload under field "image"
 * and translates Multer errors into clean 400 JSON responses.
 */
export function uploadMemoryImage(req, res, next) {
  const singleUpload = upload.single('image');

  singleUpload(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        const maxMb = Number(process.env.MAX_UPLOAD_MB) || 5;
        return res.status(400).json({
          message: `Image exceeds the ${maxMb} MB size limit.`,
        });
      }
      return res.status(400).json({
        message: `Upload error: ${err.message}`,
      });
    }

    return res.status(err.statusCode || 400).json({
      message: err.message || 'Invalid image upload.',
    });
  });
}
