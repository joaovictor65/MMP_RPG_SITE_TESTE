const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const Comment = {
  create({ post_id, user_id, content, parent_id = null }) {
    const id = uuidv4();
    db.prepare(`
      INSERT INTO comments (id, post_id, user_id, content, parent_id)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, post_id, user_id, content, parent_id);
    return this.findById(id);
  },

  findById(id) {
    return db.prepare(`
      SELECT c.*, u.username, u.avatar, u.role as user_role
      FROM comments c
      JOIN users u ON u.id = c.user_id
      WHERE c.id = ?
    `).get(id);
  },

  findByPost(post_id) {
    const rows = db.prepare(`
      SELECT c.*, u.username, u.avatar, u.role as user_role
      FROM comments c
      JOIN users u ON u.id = c.user_id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
    `).all(post_id);

    const map = {};
    const roots = [];
    rows.forEach(r => { map[r.id] = { ...r, replies: [] }; });
    rows.forEach(r => {
      if (r.parent_id && map[r.parent_id]) {
        map[r.parent_id].replies.push(map[r.id]);
      } else {
        roots.push(map[r.id]);
      }
    });
    return roots;
  },

  update(id, content) {
    db.prepare("UPDATE comments SET content = ?, updated_at = datetime('now') WHERE id = ?")
      .run(content, id);
    return this.findById(id);
  },

  delete(id) {
    return db.prepare('DELETE FROM comments WHERE id = ?').run(id).changes > 0;
  },
};

module.exports = Comment;
