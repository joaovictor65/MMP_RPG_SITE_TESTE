const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const Post = {
  create({ user_id, category_id, title, content, media_url, media_type, youtube_id }) {
    const id   = uuidv4();
    db.prepare(`
      INSERT INTO posts (id, user_id, category_id, title, content, media_url, media_type, youtube_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, user_id, category_id, title, content,
           media_url || null, media_type || null, youtube_id || null);
    return this.findById(id);
  },

  findById(id) {
    return db.prepare(`
      SELECT
        p.*,
        u.username, u.avatar, u.role as user_role,
        c.name as category_name, c.slug as category_slug, c.icon as category_icon,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count,
        (SELECT COUNT(*) FROM likes    WHERE post_id = p.id) as like_count
      FROM posts p
N      JOIN users      u ON u.id = p.user_id
      JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
    `).get(id);
  },

  findAll({ category_id, page = 1, limit = 20, search }) {
    const offset = (page - 1) * limit;
    const where  = [];
    const params = [];

    if (category_id) { where.push('p.category_id = ?'); params.push(category_id); }
    if (search)      { where.push("(p.title LIKE ? OR p.content LIKE ?)"); params.push(`%${search}%`, `%${search}%`); }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const rows = db.prepare(`
      SELECT
        p.id, p.title, p.content, p.media_url, p.media_type, p.youtube_id,
        p.views, p.is_pinned, p.is_locked, p.created_at,
        u.username, u.avatar, u.role as user_role,
        c.name as category_name, c.slug as category_slug, c.icon as category_icon,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count,
        (SELECT COUNT(*) FROM likes    WHERE post_id = p.id) as like_count
      FROM posts p
      JOIN users      u ON u.id = p.user_id
      JOIN categories c ON c.id = p.category_id
      ${whereClause}
      ORDER BY p.is_pinned DESC, p.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset);

    const total = db.prepare(`
      SELECT COUNT(*) as c FROM posts p ${whereClause}
    `).get(...params).c;

    return { rows, total, page, limit, pages: Math.ceil(total / limit) };
  },

  findByUser(user_id, { page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const rows = db.prepare(`
      SELECT
        p.id, p.title, p.media_type, p.views, p.created_at,
        c.name as category_name, c.slug as category_slug, c.icon as category_icon,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comment_count,
        (SELECT COUNT(*) FROM likes    WHERE post_id = p.id) as like_count
      FROM posts p
      JOIN categories c ON c.id = p.category_id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `).all(user_id, limit, offset);

    const total = db.prepare('SELECT COUNT(*) as c FROM posts WHERE user_id = ?').get(user_id).c;
    return { rows, total, page, limit, pages: Math.ceil(total / limit) };
  },

  update(id, { title, content, media_url, media_type, youtube_id }) {
    const fields = [];
    const params = [];
    if (title      !== undefined) { fields.push('title = ?');      params.push(title);      }
    if (content    !== undefined) { fields.push('content = ?');    params.push(content);    }
    if (media_url  !== undefined) { fields.push('media_url = ?');  params.push(media_url);  }
    if (media_type !== undefined) { fields.push('media_type = ?'); params.push(media_type); }
    if (youtube_id !== undefined) { fields.push('youtube_id = ?'); params.push(youtube_id); }
    if (!fields.length) return this.findById(id);
    fields.push("updated_at = datetime('now')");
    params.push(id);
    db.prepare(`UPDATE posts SET ${fields.join(', ')} WHERE id = ?`).run(...params);
    return this.findById(id);
  },

  incrementViews(id) {
    db.prepare('UPDATE posts SET views = views + 1 WHERE id = ?').run(id);
  },

  delete(id) {
    return db.prepare('DELETE FROM posts WHERE id = ?').run(id).changes > 0;
  },

  toggleLike(post_id, user_id) {
    const existing = db.prepare('SELECT id FROM likes WHERE post_id = ? AND user_id = ?')
                       .get(post_id, user_id);
    if (existing) {
      db.prepare('DELETE FROM likes WHERE post_id = ? AND user_id = ?').run(post_id, user_id);
      return { liked: false };
    } else {
      db.prepare('INSERT INTO likes (id, post_id, user_id) VALUES (?, ?, ?)')
        .run(uuidv4(), post_id, user_id);
      return { liked: true };
    }
  },

  isLikedBy(post_id, user_id) {
    return !!db.prepare('SELECT 1 FROM likes WHERE post_id = ? AND user_id = ?').get(post_id, user_id);
  },
};

module.exports = Post;
