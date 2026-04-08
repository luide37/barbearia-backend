function requireRole(roles) {
  const allowed = Array.isArray(roles) ? roles : [roles];
  return function roleMiddleware(req, res, next) {
    const role = req.auth?.role;
    if (!role) {
      return res.status(401).json({ success: false, message: 'Não autenticado', data: null });
    }
    if (!allowed.includes(role)) {
      return res.status(403).json({ success: false, message: 'Sem permissão', data: null });
    }
    return next();
  };
}

module.exports = { requireRole };

