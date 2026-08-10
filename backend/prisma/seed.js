const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

// كل الصلاحيات المتاحة في النظام — قابلة للتوسع مستقبلاً بإضافة أسطر فقط
const MODULES = [
  'projects', 'services', 'news', 'jobs', 'applications', 'messages',
  'company', 'locations', 'statistics', 'media', 'users', 'settings',
  'logs', 'maintenance', 'seo',
];
const ACTIONS = ['create', 'read', 'update', 'delete'];

const ROLES = [
  {
    name: 'super_admin', label: 'Super Admin', isSystem: true,
    permissions: 'ALL',
  },
  {
    name: 'admin', label: 'Admin', isSystem: true,
    permissions: MODULES.filter((m) => !['users', 'settings'].includes(m)).flatMap((m) => ACTIONS.map((a) => `${m}.${a}`)),
  },
  {
    name: 'content_manager', label: 'Content Manager', isSystem: true,
    permissions: ['news', 'services', 'projects', 'media'].flatMap((m) => ACTIONS.map((a) => `${m}.${a}`)),
  },
  {
    name: 'project_manager', label: 'Project Manager', isSystem: true,
    permissions: ['create', 'read', 'update'].map((a) => `projects.${a}`).concat(['media.create', 'media.read']),
  },
  {
    name: 'hr_manager', label: 'HR Manager', isSystem: true,
    permissions: ['jobs', 'applications'].flatMap((m) => ACTIONS.map((a) => `${m}.${a}`)),
  },
  {
    name: 'editor', label: 'Editor', isSystem: true,
    permissions: ['news.update', 'services.update', 'projects.update', 'media.create'],
  },
];

async function main() {
  console.log('🌱 Seeding permissions...');
  const allPermissionKeys = MODULES.flatMap((m) => ACTIONS.map((a) => `${m}.${a}`)).concat(['settings.manage', 'logs.read']);

  const permissionRecords = {};
  for (const key of allPermissionKeys) {
    const [module, action] = key.split('.');
    const perm = await prisma.permission.upsert({
      where: { key },
      update: {},
      create: { key, module, action },
    });
    permissionRecords[key] = perm;
  }

  console.log('🌱 Seeding roles...');
  for (const roleDef of ROLES) {
    const role = await prisma.role.upsert({
      where: { name: roleDef.name },
      update: {},
      create: { name: roleDef.name, label: roleDef.label, isSystem: roleDef.isSystem },
    });

    const permsToAssign = roleDef.permissions === 'ALL' ? allPermissionKeys : roleDef.permissions;
    for (const key of permsToAssign) {
      if (!permissionRecords[key]) continue;
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: permissionRecords[key].id } },
        update: {},
        create: { roleId: role.id, permissionId: permissionRecords[key].id },
      });
    }
  }

  console.log('🌱 Seeding a development-only Super Admin user...');
  const passwordHash = await bcrypt.hash('ChangeMe!2026', 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { fullName: 'Super Admin', email: 'admin@example.com', passwordHash },
  });

  const superAdminRole = await prisma.role.findUnique({ where: { name: 'super_admin' } });
  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: superAdmin.id, roleId: superAdminRole.id } },
    update: {},
    create: { userId: superAdmin.id, roleId: superAdminRole.id },
  });

  console.log('✅ Seed complete.');
  console.log('   Dev login -> email: admin@example.com | password: ChangeMe!2026');
  console.log('   ⚠️  غيّر كلمة المرور هذه فوراً بعد أول نشر Production.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
