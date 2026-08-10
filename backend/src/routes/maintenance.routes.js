const express = require('express');
const router = express.Router();
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission } = require('../middleware/permission.middleware');
const { analyzeEquipment, runScheduledScan } = require('../ai/predictiveMaintenance.service');

// Record a new sensor/operational reading for a piece of equipment
router.post('/readings', requireAuth, requirePermission('maintenance.create'), async (req, res) => {
  const { equipmentId, equipmentName, facility, temperature, pressure, vibration, flowRate, extraData } = req.body;
  if (!equipmentId || !equipmentName) {
    return res.status(400).json({ error: 'equipmentId and equipmentName are required.' });
  }
  const reading = await prisma.equipmentReading.create({
    data: { equipmentId, equipmentName, facility, temperature, pressure, vibration, flowRate, extraData },
  });
  res.status(201).json(reading);
});

// Run AI analysis on-demand for one equipment unit -> returns a risk alert
router.post('/analyze/:equipmentId', requireAuth, requirePermission('maintenance.read'), async (req, res) => {
  try {
    const alert = await analyzeEquipment(req.params.equipmentId);
    res.json(alert);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Run AI analysis across all equipment with recent readings (used by the scheduler too)
router.post('/analyze-all', requireAuth, requirePermission('maintenance.read'), async (req, res) => {
  const results = await runScheduledScan();
  res.json(results);
});

// List current alerts (open ones first, most severe first)
router.get('/alerts', requireAuth, requirePermission('maintenance.read'), async (req, res) => {
  const alerts = await prisma.maintenanceAlert.findMany({
    orderBy: [{ status: 'asc' }, { riskScore: 'desc' }, { createdAt: 'desc' }],
    take: 100,
  });
  res.json(alerts);
});

// Acknowledge / resolve an alert
router.patch('/alerts/:id', requireAuth, requirePermission('maintenance.update'), async (req, res) => {
  const { status } = req.body; // acknowledged | resolved
  const alert = await prisma.maintenanceAlert.update({
    where: { id: req.params.id },
    data: { status },
  });
  res.json(alert);
});

module.exports = router;
