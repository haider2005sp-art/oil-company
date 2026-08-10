const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission, requireAnyRole } = require('../middleware/permission.middleware');

router.get('/', requireAuth, requirePermission('logs.read'), async (req, res) => {
  const { module, userId, result } = req.query;
  const logs = await prisma.activityLog.findMany({
    where: {
      ...(module && { module }),
      ...(userId && { userId }),
      ...(result && { result }),
    },
    include: { user: { select: { fullName: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
  res.json(logs);
});

// حذف السجلات مسموح فقط لـ Super Admin كما طلبت
router.delete('/', requireAuth, requireAnyRole('super_admin'), async (req, res) => {
  await prisma.activityLog.deleteMany({});
  res.json({ success: true });
});

module.exports = router;
