const router = require('express').Router();
const PostController  = require('../controllers/postController');
const { requireAuth, optionalAuth } = require('../middlewares/authMiddleware');
const { uploadPost }  = require('../middlewares/uploadMiddleware');
const { postValidators } = require('../utils/validators');

router.get('/',    optionalAuth, PostController.getAll);
router.get('/:id', optionalAuth, PostController.getOne);

router.post('/',       requireAuth, uploadPost, postValidators.create, PostController.create);
router.put('/:id',     requireAuth,             postValidators.update,  PostController.update);
router.delete('/:id',  requireAuth,                                     PostController.delete);
router.post('/:id/like', requireAuth,                                   PostController.toggleLike);

module.exports = router;
