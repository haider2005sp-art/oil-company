const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required.' });

  const user = await prisma.user.findUnique({
    where: { email },
    include: { roles: { include: { role: true } } },
  });

  const genericError = () => res.status(401).json({ error: 'Invalid email or password.' });

  if (!user || !user.isActive) {
    await prisma.activityLog.create({
      data: { action: 'login.failed', module: 'auth', details: `email=${email}`, result: 'failed' },
    });
    return genericError();
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    await prisma.activityLog.create({
      data: { userId: user.id, action: 'login.failed', module: 'auth', result: 'failed' },
    });
    return genericError();
  }

  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '8h' });

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await prisma.activityLog.create({
    data: { userId: user.id, action: 'login.success', module: 'auth', result: 'success' },
  });

  res.json({
    token,
    user: {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      roles: user.roles.map((r) => r.role.name),
    },
  });
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: req.user, permissions: Array.from(req.permissions) });
});

// POST /api/auth/logout (stateless JWT — mainly logs the action)
router.post('/logout', requireAuth, async (req, res) => {
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'logout', module: 'auth', result: 'success' },
  });
  res.json({ success: true });
});

module.exports = router;
