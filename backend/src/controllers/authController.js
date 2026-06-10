const jwt      = require('jsonwebtoken');
const User     = require('../models/User');
const { validationResult } = require('express-validator');

// ── Helpers ──────────────────────────────────────────────────────────────────
const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const AuthController = {
  // POST /api/auth/register
  async register(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { username, email, password } = req.body;

    if (User.emailExists(email)) {
      return res.status(409).json({ success: false, message: 'E-mail já cadastrado.' });
    }
    if (User.usernameExists(username)) {
      return res.status(409).json({ success: false, message: 'Nome de usuário já existe.' });
    }

    const user  = User.create({ username, email, password });
    const token = signToken({ id: user.id, role: user.role });

    return res.status(201).json({
      success: true,
      message: 'Conta criada com sucesso!',
      token,
      user,
    });
  },

  // POST /api/auth/login
  async login(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;
    const dbUser = User.findByEmail(email);

    if (!dbUser || !User.verifyPassword(password, dbUser.password)) {
      return res.status(401).json({ success: false, message: 'E-mail ou senha incorretos.' });
    }
    if (dbUser.is_banned) {
      return res.status(403).json({ success: false, message: 'Sua conta foi suspensa.' });
    }

    // Strip password before sending
    const { password: _, ...safeUser } = dbUser;
    const token = signToken({ id: safeUser.id, role: safeUser.role });

    return res.json({ success: true, token, user: safeUser });
  },

  // GET /api/auth/me
  async me(req, res) {
    const user = User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
    return res.json({ success: true, user });
  },
};

module.exports = AuthController;
