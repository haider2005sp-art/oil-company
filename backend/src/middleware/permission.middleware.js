// ============================================================
// Real backend permission enforcement.
// Even if a Content Manager crafts a raw API request to delete a
// user, this middleware blocks it before it reaches the controller.
// Usage: router.delete('/users/:id', requireAuth, requirePermission('users.delete'), ctrl)
// ============================================================

function requirePermission(permissionKey) {
  return (req, res, next) => {
    // super_admin implicitly bypasses granular checks
    if (req.user?.roles?.includes('super_admin')) return next();

    if (!req.permissions || !req.permissions.has(permissionKey)) {
      return res.status(403).json({
        error: `Forbidden: missing permission '${permissionKey}'.`,
      });
    }
    next();
  };
}

function requireAnyRole(...roles) {
  return (req, res, next) => {
    if (!req.user?.roles?.some((r) => roles.includes(r))) {
      return res.status(403).json({ error: 'Forbidden: insufficient role.' });
    }
    next();
  };
}

module.exports = { requirePermission, requireAnyRole };
