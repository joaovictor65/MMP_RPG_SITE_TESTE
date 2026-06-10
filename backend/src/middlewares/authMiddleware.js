const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// bloqueia sem token
const requireAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Token de acesso obrigatório.' });
  }

  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user    = User.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'Usuário não encontrado.' });
    if (user.is_banned) return res.status(403).json({ success: false, message: 'Conta suspensa.' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token inválido ou expirado.' });
  }
};

// injeta req.user se houver token, mas não bloqueia
const optionalAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
      req.user = User.findById(decoded.id);
    } catch {
      // Token inválido
    }
  }
  next();
};

// Exige role mínimo
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ success: false, message: 'Não autenticado.' });
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ success: false, message: 'Sem permissão suficiente.' });
  }
  next();
};

module.exports = { requireAuth, optionalAuth, requireRole };
