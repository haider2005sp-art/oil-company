const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const prisma = require('../utils/prisma');
const { requireAuth } = require('../middleware/auth.middleware');
const { requirePermission, requireAnyRole } = require('../middleware/permission.middleware');

// ---------- USERS ----------
router.get('/users', requireAuth, requirePermission('users.read'), async (req, res) => {
  const users = await prisma.user.findMany({
    include: { roles: { include: { role: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json(
    users.map((u) => ({
      id: u.id,
      fullName: u.fullName,
      email: u.email,
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt,
      roles: u.roles.map((r) => r.role.name),
    }))
  );
});

router.post('/users', requireAuth, requirePermission('users.create'), async (req, res) => {
  const { fullName, email, password, roleNames } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ error: 'fullName, email and password are required.' });
  }

  // منع إنشاء Super Admin إلا من قبل Super Admin آخر
  if (roleNames?.includes('super_admin') && !req.user.roles.includes('super_admin')) {
    return res.status(403).json({ error: 'Only a Super Admin can assign the super_admin role.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { fullName, email, passwordHash } });

  if (roleNames?.length) {
    const roles = await prisma.role.findMany({ where: { name: { in: roleNames } } });
    await prisma.userRole.createMany({
      data: roles.map((r) => ({ userId: user.id, roleId: r.id })),
    });
  }

  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'user.created', module: 'users', details: email, result: 'success' },
  });
  res.status(201).json({ id: user.id, fullName, email });
});

router.put('/users/:id', requireAuth, requirePermission('users.update'), async (req, res) => {
  const target = await prisma.user.findUnique({
    where: { id: req.params.id },
    include: { roles: { include: { role: true } } },
  });
  if (!target) return res.status(404).json({ error: 'User not found.' });

  // Admin (غير Super Admin) لا يستطيع تعديل مستخدم هو Super Admin
  const targetIsSuperAdmin = target.roles.some((r) => r.role.name === 'super_admin');
  if (targetIsSuperAdmin && !req.user.roles.includes('super_admin')) {
    return res.status(403).json({ error: 'Cannot modify a Super Admin account.' });
  }

  const { fullName, isActive } = req.body;
  const updated = await prisma.user.update({
    where: { id: req.params.id },
    data: { fullName, isActive },
  });
  res.json(updated);
});

router.delete('/users/:id', requireAuth, requirePermission('users.delete'), async (req, res) => {
  const target = await prisma.user.findUnique({
    where: { id: req.params.id },
    include: { roles: { include: { role: true } } },
  });
  if (target?.roles.some((r) => r.role.name === 'super_admin')) {
    return res.status(403).json({ error: 'Super Admin accounts cannot be deleted.' });
  }
  await prisma.user.delete({ where: { id: req.params.id } });
  await prisma.activityLog.create({
    data: { userId: req.user.id, action: 'user.deleted', module: 'users', result: 'success' },
  });
  res.json({ success: true });
});

// ---------- ROLES & PERMISSIONS (قابلة للتوسع - Super Admin فقط) ----------
router.get('/roles', requireAuth, requirePermission('users.read'), async (req, res) => {
  const roles = await prisma.role.findMany({ include: { permissions: { include: { permission: true } } } });
  res.json(roles.map((r) => ({
    id: r.id, name: r.name, label: r.label, isSystem: r.isSystem,
    permissions: r.permissions.map((p) => p.permission.key),
  })));
});

router.get('/permissions', requireAuth, requirePermission('users.read'), async (req, res) => {
  res.json(await prisma.permission.findMany());
});

// إنشاء دور جديد بصلاحيات مخصصة (Enterprise-level: يسمح للـ Super Admin بالتوسع مستقبلاً)
router.post('/roles', requireAuth, requireAnyRole('super_admin'), async (req, res) => {
  const { name, label, description, permissionKeys } = req.body;
  const role = await prisma.role.create({ data: { name, label, description, isSystem: false } });

  if (permissionKeys?.length) {
    const perms = await prisma.permission.findMany({ where: { key: { in: permissionKeys } } });
    await prisma.rolePermission.createMany({
      data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })),
    });
  }
  res.status(201).json(role);
});

router.put('/roles/:id/permissions', requireAuth, requireAnyRole('super_admin'), async (req, res) => {
  const { permissionKeys } = req.body;
  const role = await prisma.role.findUnique({ where: { id: req.params.id } });
  if (role.isSystem) return res.status(403).json({ error: 'System roles cannot be modified.' });

  await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
  const perms = await prisma.permission.findMany({ where: { key: { in: permissionKeys } } });
  await prisma.rolePermission.createMany({
    data: perms.map((p) => ({ roleId: role.id, permissionId: p.id })),
  });
  res.json({ success: true });
});

router.delete('/roles/:id', requireAuth, requireAnyRole('super_admin'), async (req, res) => {
  const role = await prisma.role.findUnique({ where: { id: req.params.id } });
  if (role.isSystem) return res.status(403).json({ error: 'System roles cannot be deleted.' });
  await prisma.role.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

module.exports = router;
