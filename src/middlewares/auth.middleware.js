const { verifyToken } = require('../utils/jwt');

function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Não autenticado', data: null });
  }
  const token = header.slice(7);
  try {
    const decoded = verifyToken(token);
    req.auth = { userId: decoded.userId, role: decoded.role };
    return next();
  } catch (_) {
    return res.status(401).json({ success: false, message: 'Token inválido ou expirado', data: null });
  }
}

module.exports = { requireAuth };

