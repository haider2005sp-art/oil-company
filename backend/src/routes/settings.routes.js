const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');

// PUBLIC — يستخدمها الـ Frontend لبناء meta tags وروابط التواصل
router.get('/public', async (req, res) => {
  const settings = await prisma.siteSettings.findFirst();
  const socialLinks = await prisma.socialLink.findMany({ orderBy: { order: 'asc' } });
  res.json({ settings, socialLinks });
});

// ADMIN: Settings + SEO
router.put('/', requireAuth, requirePermission('settings.manage'), async (req, res) => {
  const existing = await prisma.siteSettings.findFirst();
  const saved = existing
    ? await prisma.siteSettings.update({ where: { id: existing.id }, data: req.body })
    : await prisma.siteSettings.create({ data: req.body });
  res.json(saved);
});

// ADMIN: Social Links
router.post('/social-links', requireAuth, requirePermission('settings.manage'), async (req, res) => {
  res.status(201).json(await prisma.socialLink.create({ data: req.body }));
});

router.put('/social-links/:id', requireAuth, requirePermission('settings.manage'), async (req, res) => {
  res.json(await prisma.socialLink.update({ where: { id: req.params.id }, data: req.body }));
});

router.delete('/social-links/:id', requireAuth, requirePermission('settings.manage'), async (req, res) => {
  await prisma.socialLink.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

module.exports = router;
