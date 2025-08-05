const Label = require('../models/Label');

class LabelController {
  async addLabel(req, res) {
    try {
      const { name } = req.body;
      const userId = req.user.userId;
      const newLabel = new Label({ name, user: userId });
      await newLabel.save();
      res.status(201).json({ message: 'Label added', label: newLabel });
    } catch (error) {
      res.status(500).json({ error: 'Failed to add label', details: error.message });
    }
  }

  async listLabels(req, res) {
    try {
      const userId = req.user.userId;
      const labels = await Label.find({ user: userId });
      res.json({ labels });
    } catch (error) {
      res.status(500).json({ error: 'Failed to list labels', details: error.message });
    }
  }
}
module.exports = new LabelController();