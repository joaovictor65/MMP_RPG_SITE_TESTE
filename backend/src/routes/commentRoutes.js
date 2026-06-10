const router = require('express').Router({ mergeParams: true });
const CommentController = require('../controllers/commentController');
const { requireAuth }   = require('../middlewares/authMiddleware');
const { commentValidators } = require('../utils/validators');

router.post('/', requireAuth, commentValidators.create, CommentController.create);

module.exports = router;
