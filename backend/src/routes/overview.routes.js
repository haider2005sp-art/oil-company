const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');

router.get('/overview', requireAuth, async (req, res) => {
  const [projects, services, openJobs, applications, messages, users] = await Promise.all([
    prisma.project.count(),
    prisma.service.count(),
    prisma.job.count({ where: { isPublished: true } }),
    prisma.jobApplication.count(),
    prisma.contactMessage.count({ where: { status: 'NEW' } }),
    prisma.user.count(),
  ]);
  res.json({ projects, services, openJobs, applications, messages, users });
});

module.exports = router;
