const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');

// PUBLIC
router.get('/public', async (req, res) => {
  const { department, location, type } = req.query;
  const jobs = await prisma.job.findMany({
    where: {
      isPublished: true,
      ...(department && { department }),
      ...(location && { location }),
      ...(type && { employmentType: type }),
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(jobs);
});

router.get('/public/:id', async (req, res) => {
  const job = await prisma.job.findFirst({ where: { id: req.params.id, isPublished: true } });
  if (!job) return res.status(404).json({ error: 'Job not found.' });
  res.json(job);
});

// يستقبل طلب تقديم من أي زائر (لا يحتاج تسجيل دخول)
router.post('/public/:id/apply', async (req, res) => {
  const { fullName, email, phone, cvUrl, coverLetter } = req.body;
  if (!fullName || !email) return res.status(400).json({ error: 'Full name and email are required.' });

  const application = await prisma.jobApplication.create({
    data: { jobId: req.params.id, fullName, email, phone, cvUrl, coverLetter },
  });
  res.status(201).json({ success: true, applicationId: application.id });
});

// ADMIN (HR Manager)
router.get('/', requireAuth, requirePermission('jobs.read'), async (req, res) => {
  res.json(await prisma.job.findMany({ orderBy: { createdAt: 'desc' } }));
});

router.post('/', requireAuth, requirePermission('jobs.create'), async (req, res) => {
  const job = await prisma.job.create({ data: req.body });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'job.created', module: 'jobs', result: 'success' },
  });
  res.status(201).json(job);
});

router.put('/:id', requireAuth, requirePermission('jobs.update'), async (req, res) => {
  const job = await prisma.job.update({ where: { id: req.params.id }, data: req.body });
  res.json(job);
});

router.delete('/:id', requireAuth, requirePermission('jobs.delete'), async (req, res) => {
  await prisma.job.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

module.exports = router;
