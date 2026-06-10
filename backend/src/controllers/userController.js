const User    = require('../models/User');
const Post    = require('../models/Post');
const { validationResult } = require('express-validator');
const path    = require('path');
const fs      = require('fs');

const UserController = {
  // GET /api/users/:username
  async getProfile(req, res) {
    const profile = User.findProfile(req.params.username);
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });
    }
    return res.json({ success: true, user: profile });
  },

  // GET /api/users/:username/posts
  async getUserPosts(req, res) {
    const user = User.findByUsername(req.params.username);
    if (!user) return res.status(404).json({ success: false, message: 'Usuário não encontrado.' });

    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const data  = Post.findByUser(user.id, { page, limit });
    return res.json({ success: true, ...data });
  },

  // PUT /api/users/profile
  async updateProfile(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { bio, username } = req.body;
    const updates = {};

    if (bio      !== undefined) updates.bio      = bio;
    if (username !== undefined) {
      if (username !== req.user.username && User.usernameExists(username)) {
        return res.status(409).json({ success: false, message: 'Nome de usuário já em uso.' });
      }
      updates.username = username;
    }

    // Avatar upload
    if (req.file) {
      const oldUser = User.findById(req.user.id);
      if (oldUser?.avatar) {
        const oldPath = path.join(process.cwd(), oldUser.avatar);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      updates.avatar = `/uploads/avatars/${req.file.filename}`;
    }

    const updated = User.updateProfile(req.user.id, updates);
    return res.json({ success: true, message: 'Perfil atualizado!', user: updated });
  },

  // PUT /api/users/password
  async changePassword(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { current_password, new_password } = req.body;
    const dbUser = User.findByEmail(req.user.email);

    if (!User.verifyPassword(current_password, dbUser.password)) {
      return res.status(401).json({ success: false, message: 'Senha atual incorreta.' });
    }

    User.updatePassword(req.user.id, new_password);
    return res.json({ success: true, message: 'Senha alterada com sucesso!' });
  },
};

module.exports = UserController;
