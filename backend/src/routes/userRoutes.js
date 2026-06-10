const router = require('express').Router();
const UserController  = require('../controllers/userController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { uploadAvatar } = require('../middlewares/uploadMiddleware');
const { userValidators } = require('../utils/validators');

router.get('/:username',       UserController.getProfile);
router.get('/:username/posts', UserController.getUserPosts);

router.put('/profile',  requireAuth, uploadAvatar, userValidators.updateProfile, UserController.updateProfile);
router.put('/password', requireAuth, userValidators.changePassword,              UserController.changePassword);

module.exports = router;
