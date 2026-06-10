const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const User = {
  // ── Create ────────────────────────────────────────────────────────────────
  create({ username, email, password }) {
    const hash = bcrypt.hashSync(password, 12);
    const id   = uuidv4();
    const stmt = db.prepare(`
      INSERT INTO users (id, username, email, password)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(id, username, email, hash);
    return this.findById(id);
  },

  // ── Read ──────────────────────────────────────────────────────────────────
  findById(id) {
    return db.prepare(`
      SELECT id, username, email, avatar, bio, role, is_banned, created_at, updated_at
      FROM users WHERE id = ?
    `).get(id);
  },

  findByEmail(email) {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  },

  findByUsername(username) {
    return db.prepare(`
      SELECT id, username, email, avatar, bio, role, is_banned, created_at, updated_at
      FROM users WHERE username = ?
    `).get(username);
  },

  findProfile(username) {
    const user = db.prepare(`
      SELECT id, username, email, avatar, bio, role, is_banned, created_at
      FROM users WHERE username = ?
    `).get(username);
    if (!user) return null;

    const postCount    = db.prepare('SELECT COUNT(*) as c FROM posts    WHERE user_id = ?').get(user.id).c;
    const commentCount = db.prepare('SELECT COUNT(*) as c FROM comments WHERE user_id = ?').get(user.id).c;

    return { ...user, post_count: postCount, comment_count: commentCount };
  },

  updateProfile(id, { username, bio, avatar }) {
    const fields = [];
    const params = [];
    if (username !== undefined) { fields.push('username = ?'); params.push(username); }
    if (bio      !== undefined) { fields.push('bio = ?');      params.push(bio);      }
    if (avatar   !== undefined) { fields.push('avatar = ?');   params.push(avatar);   }

    if (!fields.length) return this.findById(id);

    fields.push("updated_at = datetime('now')");
    params.push(id);
    db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...params);
    return this.findById(id);
  },

  updatePassword(id, newPassword) {
    const hash = bcrypt.hashSync(newPassword, 12);
    db.prepare("UPDATE users SET password = ?, updated_at = datetime('now') WHERE id = ?")
      .run(hash, id);
  },

  verifyPassword(plainText, hash) {
    return bcrypt.compareSync(plainText, hash);
  },

  emailExists(email) {
    return !!db.prepare('SELECT 1 FROM users WHERE email = ?').get(email);
  },

  usernameExists(username) {
    return !!db.prepare('SELECT 1 FROM users WHERE username = ?').get(username);
  },
};

module.exports = User;
