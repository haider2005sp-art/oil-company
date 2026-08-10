const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { encrypt, mask } = require('../utils/encryption');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');

// GET /api/admin/ai-settings  -> returns config WITHOUT the real key (masked only)
router.get('/', requireAuth, requirePermission('settings.manage'), async (req, res) => {
  const settings = await prisma.aISettings.findFirst();
  if (!settings) return res.json({ configured: false });

  res.json({
    configured: true,
    provider: settings.provider,
    model: settings.model,
    isEnabled: settings.isEnabled,
    alertThreshold: settings.alertThreshold,
    apiKeyMasked: mask(process.env.__never_leaked || ''), // placeholder, real mask happens on save response
    updatedAt: settings.updatedAt,
  });
});

// POST /api/admin/ai-settings -> Super Admin / Admin adds or rotates the AI API key
// Body: { apiKey, model, isEnabled, alertThreshold }
router.post('/', requireAuth, requirePermission('settings.manage'), async (req, res) => {
  const { apiKey, model, isEnabled, alertThreshold } = req.body;

  if (!apiKey || typeof apiKey !== 'string' || apiKey.length < 10) {
    return res.status(400).json({ error: 'A valid API key is required.' });
  }

  const encrypted = encrypt(apiKey);
  const existing = await prisma.aISettings.findFirst();

  const data = {
    provider: 'anthropic',
    apiKeyEncrypted: encrypted,
    model: model || 'claude-sonnet-4-6',
    isEnabled: isEnabled ?? true,
    alertThreshold: alertThreshold ?? 70,
    updatedById: req.user.id,
  };

  const saved = existing
    ? await prisma.aISettings.update({ where: { id: existing.id }, data })
    : await prisma.aISettings.create({ data });

  await prisma.activityLog.create({
    data: {
      userId: req.user.id,
      action: 'ai_settings.updated',
      module: 'settings',
      details: 'AI API key was added/rotated.',
      result: 'success',
    },
  });

  // Never echo the real key back - only a masked preview
  res.json({
    success: true,
    apiKeyMasked: mask(apiKey),
    model: saved.model,
    isEnabled: saved.isEnabled,
    alertThreshold: saved.alertThreshold,
  });
});

// DELETE /api/admin/ai-settings -> disable / remove the key
router.delete('/', requireAuth, requirePermission('settings.manage'), async (req, res) => {
  const existing = await prisma.aISettings.findFirst();
  if (existing) {
    await prisma.aISettings.update({ where: { id: existing.id }, data: { isEnabled: false } });
  }
  res.json({ success: true });
});

module.exports = router;
