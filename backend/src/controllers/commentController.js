const Comment = require('../models/Comment');
const Post    = require('../models/Post');
const { validationResult } = require('express-validator');

const CommentController = {
  // POST /api/posts/:postId/comments
  async create(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const post = Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ success: false, message: 'Post não encontrado.' });
    if (post.is_locked) {
      return res.status(403).json({ success: false, message: 'Este post está bloqueado para novos comentários.' });
    }

    const { content, parent_id } = req.body;

    // Validate parent comment belongs to same post
    if (parent_id) {
      const parent = Comment.findById(parent_id);
      if (!parent || parent.post_id !== post.id) {
        return res.status(400).json({ success: false, message: 'Comentário pai inválido.' });
      }
    }

    const comment = Comment.create({
      post_id:   post.id,
      user_id:   req.user.id,
      content,
      parent_id: parent_id || null,
    });

    return res.status(201).json({ success: true, comment });
  },

  // PUT /api/comments/:id
  async update(req, res) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ success: false, errors: errors.array() });
    }

    const comment = Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comentário não encontrado.' });

    if (comment.user_id !== req.user.id && req.user.role === 'member') {
      return res.status(403).json({ success: false, message: 'Sem permissão.' });
    }

    const updated = Comment.update(comment.id, req.body.content);
    return res.json({ success: true, comment: updated });
  },

  // DELETE /api/comments/:id
  async delete(req, res) {
    const comment = Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comentário não encontrado.' });

    if (comment.user_id !== req.user.id && req.user.role === 'member') {
      return res.status(403).json({ success: false, message: 'Sem permissão.' });
    }

    Comment.delete(comment.id);
    return res.json({ success: true, message: 'Comentário removido.' });
  },
};

module.exports = CommentController;
