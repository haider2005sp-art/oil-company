const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');

// ---------- حماية رفع الملفات ----------
const ALLOWED_TYPES = {
  'image/jpeg': 'image', 'image/png': 'image', 'image/webp': 'image',
  'application/pdf': 'pdf',
};
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, process.env.UPLOAD_DIR || 'uploads'),
  filename: (req, file, cb) => {
    const safeExt = path.extname(file.originalname).toLowerCase();
    const randomName = crypto.randomBytes(16).toString('hex');
    cb(null, `${randomName}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_SIZE },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES[file.mimetype]) {
      return cb(new Error('نوع الملف غير مسموح به. المسموح: JPG, PNG, WEBP, PDF فقط.'));
    }
    cb(null, true);
  },
});

// رفع ملف جديد
router.post('/upload', requireAuth, requirePermission('media.create'), (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

    const media = await prisma.mediaFile.create({
      data: {
        fileName: req.file.originalname,
        url: `/uploads/${req.file.filename}`,
        fileType: ALLOWED_TYPES[req.file.mimetype],
        sizeBytes: req.file.size,
        uploadedBy: req.user.id,
      },
    });
    res.status(201).json(media);
  });
});

// قائمة الملفات + بحث
router.get('/', requireAuth, requirePermission('media.read'), async (req, res) => {
  const { q } = req.query;
  const files = await prisma.mediaFile.findMany({
    where: q ? { fileName: { contains: q, mode: 'insensitive' } } : undefined,
    orderBy: { createdAt: 'desc' },
  });
  res.json(files);
});

router.delete('/:id', requireAuth, requirePermission('media.delete'), async (req, res) => {
  await prisma.mediaFile.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

module.exports = router;
