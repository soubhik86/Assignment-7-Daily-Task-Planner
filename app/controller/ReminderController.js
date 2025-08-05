// controllers/ReminderController.js
const Reminder = require('../models/Reminder');
const Task = require('../models/Task');

class ReminderController {
  async setReminder(req, res) {
    try {
      const { taskId, type, time, repeat } = req.body;
      const userId = req.user.userId;

      // Verify task belongs to the user
      const task = await Task.findById(taskId);
      if (!task) return res.status(404).json({ error: 'Task not found' });

      const newReminder = new Reminder({
        task: taskId,
        user: userId,
        type,
        time,
        repeat: repeat || null
      });

      await newReminder.save();
      res.status(201).json({ message: 'Reminder set successfully', reminder: newReminder });
    } catch (error) {
      res.status(500).json({ error: 'Failed to set reminder', details: error.message });
    }
  }

  async editReminder(req, res) {
    try {
      const { type, time, repeat } = req.body;
      const id=req.params.id
      const reminder = await Reminder.findByIdAndUpdate(
        id,
        { type, time, repeat },
        { new: true }
      );
      if (!reminder) return res.status(404).json({ error: 'Reminder not found' });
      res.json({ message: 'Reminder updated', reminder });
    } catch (error) {
      res.status(500).json({ error: 'Failed to edit reminder', details: error.message });
    }
  }

  async deleteReminder(req, res) {
    try {
      const id=req.params.id
      const reminder = await Reminder.findOneAndDelete(id);
      if (!reminder) return res.status(404).json({ error: 'Reminder not found' });
      res.json({ message: 'Reminder deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete reminder', details: error.message });
    }
  }
}

module.exports = new ReminderController();
