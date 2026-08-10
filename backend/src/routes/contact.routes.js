const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');

// PUBLIC — نموذج التواصل في صفحة Contact Us
router.post('/public', async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }
  await prisma.contactMessage.create({ data: { name, email, phone, subject, message } });
  res.status(201).json({ success: true });
});

// ADMIN
router.get('/', requireAuth, requirePermission('messages.read'), async (req, res) => {
  const { status } = req.query;
  res.json(
    await prisma.contactMessage.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
    })
  );
});

router.patch('/:id/status', requireAuth, requirePermission('messages.update'), async (req, res) => {
  const message = await prisma.contactMessage.update({
    where: { id: req.params.id },
    data: { status: req.body.status },
  });
  res.json(message);
});

router.delete('/:id', requireAuth, requirePermission('messages.delete'), async (req, res) => {
  await prisma.contactMessage.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

module.exports = router;
