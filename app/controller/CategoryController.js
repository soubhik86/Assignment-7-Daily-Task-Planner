const Category = require('../models/Category');

class CategoryController {
  async getCategories(req, res) {
    try {
       const categories = await Category.find();

       res.status(200).json({ message: 'Category fetched successfully',totalCount:categories.length,category: categories });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetched Category', details: error.message });
    }
  }

  async addCategory(req, res) {
    try {
      const { name } = req.body;
      const userId = req.user.userId;
      const newCategory = new Category({ name, user: userId });
      await newCategory.save();
      res.status(201).json({ message: 'Category added', category: newCategory });
    } catch (error) {
      res.status(500).json({ error: 'Failed to add category', details: error.message });
    }
  }

  async editCategory(req, res) {
    try {
      const { name } = req.body;
      const category = await Category.findOneAndUpdate(
        { _id: req.params.id, user: req.user.userId },
        { name },
        { new: true }
      );
      if (!category) return res.status(404).json({ error: 'Category not found' });
      res.json({ message: 'Category updated', category });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update category', details: error.message });
    }
  }

  async deleteCategory(req, res) {
    try {
      const category = await Category.findOneAndDelete({ _id: req.params.id, user: req.user.userId });
      if (!category) return res.status(404).json({ error: 'Category not found' });
      res.json({ message: 'Category deleted' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete category', details: error.message });
    }
  }
}
module.exports = new CategoryController();