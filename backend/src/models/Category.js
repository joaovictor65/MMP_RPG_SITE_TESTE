const db = require('../config/database');

const Category = {
  findAll() {
    return db.prepare(`
      SELECT
        c.*,
        (SELECT COUNT(*) FROM posts WHERE category_id = c.id) as post_count,
        (SELECT MAX(p.created_at) FROM posts p WHERE p.category_id = c.id) as last_post_at
      FROM categories c
      ORDER BY c.sort_order ASC
    `).all();
  },

  findBySlug(slug) {
    return db.prepare(`
      SELECT c.*,
        (SELECT COUNT(*) FROM posts WHERE category_id = c.id) as post_count
      FROM categories c WHERE c.slug = ?
    `).get(slug);
  },

  findById(id) {
    return db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  },
};

module.exports = Category;
