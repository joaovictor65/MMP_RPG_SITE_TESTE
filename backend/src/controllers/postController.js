const Post     = require('../models/Post');
const Category = require('../models/Category');
const Comment  = require('../models/Comment');
const { validationResult } = require('express-validator');
const path = require('path');
const fs   = require('fs');

// Extract YouTube ID from any YT URL
const extractYouTubeId = (url) => {
  if (!url) return null;
  const regex = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
};

const PostController = {
  // GET /api/posts
  async getAll(req, res) {
    const { category, page, limit, search } = req.query;
    let category_id;
    if (category) {
      const cat = Category.findBySlug(category);
      if (!cat) return res.status(404).json({ success: false, message: 'Categoria não encontrada.' });
      category_id = cat.id;
    }
    const data = Post.findAll({
      category_id,
      page:  parseInt(page)  || 1,
      limit: parseInt(limit) || 20,
      search,
    });
    return res.json({ success: true, ...data });
  },

  // GET /api/posts/:id
  async getOne(req, res) {
    const post = Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post não encontrado.' });

    Post.incrementViews(post.id);
    const comments = Comment.findByPost(post.id);

    // Include liked status if authenticated
    let liked = false;
    if (req.user) {
      liked = Post.isLikedBy(post.id, req.user.id);
    }

    return res.json({ success: true, post, comments, liked });
  },

  // POST /api/posts
  async create(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const { category_id, title, content, youtube_url } = req.body;

    // Validate category
    const cat = Category.findById(category_id);
    if (!cat) return res.status(404).json({ success: false, message: 'Categoria inválida.' });

    let media_url  = null;
    let media_type = null;
    let youtube_id = null;

    if (youtube_url) {
      youtube_id = extractYouTubeId(youtube_url);
      if (!youtube_id) {
        return res.status(400).json({ success: false, message: 'URL do YouTube inválida.' });
      }
      media_type = 'youtube';
    } else if (req.file) {
      media_url  = `/uploads/posts/${req.file.filename}`;
      media_type = req.file.mimetype === 'image/gif' ? 'gif' : 'image';
    }

    const post = Post.create({
      user_id:     req.user.id,
      category_id,
      title,
      content,
      media_url,
      media_type,
      youtube_id,
    });

    return res.status(201).json({ success: true, message: 'Post criado!', post });
  },

  // PUT /api/posts/:id
  async update(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const post = Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post não encontrado.' });

    // Owner or admin only
    if (post.user_id !== req.user.id && req.user.role === 'member') {
      return res.status(403).json({ success: false, message: 'Sem permissão.' });
    }
    if (post.is_locked && req.user.role === 'member') {
      return res.status(403).json({ success: false, message: 'Post bloqueado.' });
    }

    const { title, content } = req.body;
    const updated = Post.update(post.id, { title, content });
    return res.json({ success: true, message: 'Post atualizado!', post: updated });
  },

  // DELETE /api/posts/:id
  async delete(req, res) {
    const post = Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post não encontrado.' });

    if (post.user_id !== req.user.id && req.user.role === 'member') {
      return res.status(403).json({ success: false, message: 'Sem permissão.' });
    }

    // Remove media file if exists
    if (post.media_url) {
      const filePath = path.join(process.cwd(), post.media_url);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    Post.delete(post.id);
    return res.json({ success: true, message: 'Post removido.' });
  },

  // POST /api/posts/:id/like
  async toggleLike(req, res) {
    const post = Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post não encontrado.' });

    const result = Post.toggleLike(post.id, req.user.id);
    const count  = Post.findById(post.id).like_count;
    return res.json({ success: true, ...result, like_count: count });
  },
};

module.exports = PostController;
