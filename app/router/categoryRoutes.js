const express = require('express');
const router = express.Router();
const CategoryController = require('../controller/CategoryController');
const authCheck = require('../middleware/authCheck');

router.use(authCheck);
router.get('/category', CategoryController.getCategories);
router.post('/create/category', CategoryController.addCategory);
router.put('/update/category/:id', CategoryController.editCategory);
router.delete('/delete/category/:id', CategoryController.deleteCategory);

module.exports = router;