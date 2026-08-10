const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');

// PUBLIC — يدعم البحث والفلترة حسب النوع/الموقع/الحالة (كما طلبت في صفحة Projects)
router.get('/public', async (req, res) => {
  const { q, category, country, status } = req.query;
  const where = {
    isPublished: true,
    ...(category && { category }),
    ...(country && { country }),
    ...(status && { status }),
    ...(q && {
      OR: [
        { nameAr: { contains: q, mode: 'insensitive' } },
        { nameEn: { contains: q, mode: 'insensitive' } },
      ],
    }),
  };
  const projects = await prisma.project.findMany({
    where,
    include: { images: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(projects);
});

router.get('/public/:id', async (req, res) => {
  const project = await prisma.project.findFirst({
    where: { id: req.params.id, isPublished: true },
    include: { images: true },
  });
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  res.json(project);
});

// ADMIN
router.get('/', requireAuth, requirePermission('projects.read'), async (req, res) => {
  res.json(await prisma.project.findMany({ include: { images: true }, orderBy: { createdAt: 'desc' } }));
});

router.post('/', requireAuth, requirePermission('projects.create'), async (req, res) => {
  const { images, ...data } = req.body;
  const project = await prisma.project.create({
    data: { ...data, images: images ? { create: images } : undefined },
  });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'project.created', module: 'projects', result: 'success' },
  });
  res.status(201).json(project);
});

router.put('/:id', requireAuth, requirePermission('projects.update'), async (req, res) => {
  const { images, ...data } = req.body;
  const project = await prisma.project.update({ where: { id: req.params.id }, data });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'project.updated', module: 'projects', result: 'success' },
  });
  res.json(project);
});

router.patch('/:id/publish', requireAuth, requirePermission('projects.update'), async (req, res) => {
  const project = await prisma.project.update({
    where: { id: req.params.id },
    data: { isPublished: req.body.isPublished },
  });
  res.json(project);
});

router.delete('/:id', requireAuth, requirePermission('projects.delete'), async (req, res) => {
  await prisma.project.delete({ where: { id: req.params.id } });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'project.deleted', module: 'projects', result: 'success' },
  });
  res.json({ success: true });
});

module.exports = router;
