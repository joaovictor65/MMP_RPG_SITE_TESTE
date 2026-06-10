const Category = require('../models/Category');

const CategoryController = {
  // GET /api/categories
  async getAll(req, res) {
    const categories = Category.findAll();
    return res.json({ success: true, categories });
  },

  // GET /api/categories/:slug
  async getOne(req, res) {
    const category = Category.findBySlug(req.params.slug);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Categoria não encontrada.' });
    }
    return res.json({ success: true, category });
  },
};

module.exports = CategoryController;
