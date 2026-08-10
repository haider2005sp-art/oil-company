const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');

// GET /api/applications?status=&jobId=&q=
router.get('/', requireAuth, requirePermission('applications.read'), async (req, res) => {
  const { status, jobId, q } = req.query;
  const applications = await prisma.jobApplication.findMany({
    where: {
      ...(status && { status }),
      ...(jobId && { jobId }),
      ...(q && {
        OR: [
          { fullName: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } },
        ],
      }),
    },
    include: { job: { select: { titleAr: true, titleEn: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(applications);
});

router.patch('/:id/status', requireAuth, requirePermission('applications.update'), async (req, res) => {
  const { status, internalNotes } = req.body;
  const application = await prisma.jobApplication.update({
    where: { id: req.params.id },
    data: { status, internalNotes },
  });
  await prisma.activityLog.create({
    data: {
      userId: req.user.id,
      action: 'application.status_changed',
      module: 'applications',
      details: `-> ${status}`,
      result: 'success',
    },
  });
  res.json(application);
});

module.exports = router;
