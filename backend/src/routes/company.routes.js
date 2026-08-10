const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');

// ---------- PUBLIC (يستخدمها الموقع العام) ----------
router.get('/public', async (req, res) => {
  const info = await prisma.companyInfo.findFirst();
  const stats = await prisma.statistic.findMany({ orderBy: { order: 'asc' } });
  const leadership = await prisma.leader.findMany({ orderBy: { order: 'asc' } });
  const locations = await prisma.location.findMany();
  res.json({ info, stats, leadership, locations });
});

// ---------- ADMIN: Company Info ----------
router.put('/', requireAuth, requirePermission('company.update'), async (req, res) => {
  const existing = await prisma.companyInfo.findFirst();
  const data = req.body;
  const saved = existing
    ? await prisma.companyInfo.update({ where: { id: existing.id }, data })
    : await prisma.companyInfo.create({ data });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'company.updated', module: 'company', result: 'success' },
  });
  res.json(saved);
});

// ---------- ADMIN: Statistics ----------
router.get('/statistics', requireAuth, requirePermission('statistics.read'), async (req, res) => {
  res.json(await prisma.statistic.findMany({ orderBy: { order: 'asc' } }));
});

router.put('/statistics/:key', requireAuth, requirePermission('statistics.update'), async (req, res) => {
  const { key } = req.params;
  const { labelAr, labelEn, value, suffix, order } = req.body;
  const stat = await prisma.statistic.upsert({
    where: { key },
    update: { labelAr, labelEn, value, suffix, order },
    create: { key, labelAr, labelEn, value, suffix, order: order || 0 },
  });
  res.json(stat);
});

// ---------- ADMIN: Locations ----------
router.get('/locations', requireAuth, requirePermission('locations.read'), async (req, res) => {
  res.json(await prisma.location.findMany());
});

router.post('/locations', requireAuth, requirePermission('locations.create'), async (req, res) => {
  res.status(201).json(await prisma.location.create({ data: req.body }));
});

router.put('/locations/:id', requireAuth, requirePermission('locations.update'), async (req, res) => {
  res.json(await prisma.location.update({ where: { id: req.params.id }, data: req.body }));
});

router.delete('/locations/:id', requireAuth, requirePermission('locations.delete'), async (req, res) => {
  await prisma.location.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ---------- ADMIN: Leadership ----------
router.post('/leadership', requireAuth, requirePermission('company.update'), async (req, res) => {
  res.status(201).json(await prisma.leader.create({ data: req.body }));
});

router.put('/leadership/:id', requireAuth, requirePermission('company.update'), async (req, res) => {
  res.json(await prisma.leader.update({ where: { id: req.params.id }, data: req.body }));
});

router.delete('/leadership/:id', requireAuth, requirePermission('company.update'), async (req, res) => {
  await prisma.leader.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

module.exports = router;
