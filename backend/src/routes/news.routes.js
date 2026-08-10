const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');

// PUBLIC
router.get('/public', async (req, res) => {
  const news = await prisma.news.findMany({
    where: { isPublished: true, OR: [{ publishAt: null }, { publishAt: { lte: new Date() } }] },
    orderBy: { createdAt: 'desc' },
  });
  res.json(news);
});

router.get('/public/:id', async (req, res) => {
  const item = await prisma.news.findFirst({ where: { id: req.params.id, isPublished: true } });
  if (!item) return res.status(404).json({ error: 'News not found.' });
  res.json(item);
});

// ADMIN
router.get('/', requireAuth, requirePermission('news.read'), async (req, res) => {
  res.json(await prisma.news.findMany({ orderBy: { createdAt: 'desc' } }));
});

router.post('/', requireAuth, requirePermission('news.create'), async (req, res) => {
  const item = await prisma.news.create({ data: req.body });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'news.created', module: 'news', result: 'success' },
  });
  res.status(201).json(item);
});

router.put('/:id', requireAuth, requirePermission('news.update'), async (req, res) => {
  const item = await prisma.news.update({ where: { id: req.params.id }, data: req.body });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'news.updated', module: 'news', result: 'success' },
  });
  res.json(item);
});

router.delete('/:id', requireAuth, requirePermission('news.delete'), async (req, res) => {
  await prisma.news.delete({ where: { id: req.params.id } });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'news.deleted', module: 'news', result: 'success' },
  });
  res.json({ success: true });
});

module.exports = router;
