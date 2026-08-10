const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');

// PUBLIC
router.get('/public', async (req, res) => {
  const services = await prisma.service.findMany({
    where: { isPublished: true },
    orderBy: { order: 'asc' },
  });
  res.json(services);
});

// ADMIN
router.get('/', requireAuth, requirePermission('services.read'), async (req, res) => {
  res.json(await prisma.service.findMany({ orderBy: { order: 'asc' } }));
});

router.post('/', requireAuth, requirePermission('services.create'), async (req, res) => {
  const service = await prisma.service.create({ data: req.body });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'service.created', module: 'services', result: 'success' },
  });
  res.status(201).json(service);
});

router.put('/:id', requireAuth, requirePermission('services.update'), async (req, res) => {
  const service = await prisma.service.update({ where: { id: req.params.id }, data: req.body });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'service.updated', module: 'services', result: 'success' },
  });
  res.json(service);
});

router.delete('/:id', requireAuth, requirePermission('services.delete'), async (req, res) => {
  await prisma.service.delete({ where: { id: req.params.id } });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'service.deleted', module: 'services', result: 'success' },
  });
  res.json({ success: true });
});

module.exports = router;
