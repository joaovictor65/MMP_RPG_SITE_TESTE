const router = require('express').Router();
const CommentController = require('../controllers/commentController');
const { requireAuth }   = require('../middlewares/authMiddleware');
const { commentValidators } = require('../utils/validators');

router.put('/:id',    requireAuth, commentValidators.update, CommentController.update);
router.delete('/:id', requireAuth,                           CommentController.delete);

module.exports = router;
