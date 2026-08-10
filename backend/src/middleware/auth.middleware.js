const jwt = require('jsonwebtoken');
const prisma = require('../utils/prisma');

// Verifies the JWT and attaches the user (with roles + permissions) to req.user
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Unauthorized: no token provided.' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        roles: {
          include: {
            role: {
              include: { permissions: { include: { permission: true } } },
            },
          },
        },
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Unauthorized: account inactive or not found.' });
    }

    // Flatten permission keys, e.g. ["projects.create", "news.delete", ...]
    const permissionSet = new Set();
    const roleNames = [];
    for (const ur of user.roles) {
      roleNames.push(ur.role.name);
      for (const rp of ur.role.permissions) permissionSet.add(rp.permission.key);
    }

    req.user = { id: user.id, email: user.email, fullName: user.fullName, roles: roleNames };
    req.permissions = permissionSet;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: invalid or expired token.' });
  }
}

module.exports = { requireAuth };
