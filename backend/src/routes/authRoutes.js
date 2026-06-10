const router = require('express').Router();
const AuthController = require('../controllers/authController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { authValidators } = require('../utils/validators');

router.post('/register', authValidators.register, AuthController.register);
router.post('/login',    authValidators.login,    AuthController.login);
router.get('/me',        requireAuth,              AuthController.me);

module.exports = router;
