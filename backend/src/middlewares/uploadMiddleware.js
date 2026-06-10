const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const MAX_SIZE      = parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024; // 5 MB

const makeStorage = (folder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(process.cwd(), 'uploads', folder);
      fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const ext  = path.extname(file.originalname).toLowerCase();
      const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
      cb(null, name);
    },
  });

const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de arquivo não permitido. Use JPG, PNG, GIF ou WebP.'), false);
  }
};

const uploadAvatar = multer({ storage: makeStorage('avatars'), limits: { fileSize: MAX_SIZE }, fileFilter }).single('avatar');
const uploadPost   = multer({ storage: makeStorage('posts'),   limits: { fileSize: MAX_SIZE }, fileFilter }).single('media');

// Wrapper para tratar erros do multer
const handleUpload = (uploader) => (req, res, next) => {
  uploader(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, message: `Arquivo muito grande. Limite: ${MAX_SIZE / 1024 / 1024} MB.` });
      }
    }
    return res.status(400).json({ success: false, message: err.message });
  });
};

module.exports = { uploadAvatar: handleUpload(uploadAvatar), uploadPost: handleUpload(uploadPost) };
