const router = require('express').Router();
const CategoryController = require('../controllers/categoryController');

router.get('/',      CategoryController.getAll);
router.get('/:slug', CategoryController.getOne);

module.exports = router;
