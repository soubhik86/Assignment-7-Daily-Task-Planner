const Task = require('../models/Task');
const Label = require('../models/Label');

class TaskController {
  
 async addTask(req, res) {
  try {
    const { title, description, priority, dueDate, status, categoryId, labelsId, order } = req.body;
    const userId = req.user.userId;

    // Fetch label names from Label collection using label IDs
    const labelsData = await Label.find({ _id: { $in: labelsId } }).select('name');
    const labelNames = labelsData.map(label => label.name);

    const newTask = new Task({
      userId,
      title,
      description,
      priority,
      dueDate,
      status,
      categoryId,
      labels: labelNames, // Save label names (not objects or IDs)
      order,
    });

    await newTask.save();
    res.status(201).json({ message: 'Task created successfully', task: newTask });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add task', details: error.message });
  }
}


 async editTask(req, res) {
  try {
    const userId = req.user.userId;
    const id = req.params.id;
    const { title, description, priority, dueDate, status, categoryId, labelsId, order } = req.body;

    // Fetch label names from Label collection using label IDs
    const labelsData = await Label.find({ _id: { $in: labelsId } }).select('name');
    const labelNames = labelsData.map(label => label.name);

    const task = await Task.findByIdAndUpdate(
      id,
      {
        userId,
        title,
        description,
        priority,
        dueDate,
        status,
        categoryId,
        labels: labelNames,
        order
      },
      { new: true }
    );

    if (!task) return res.status(404).json({ error: 'Task not found' });

    res.json({ message: 'Task updated', task });
  } catch (error) {
    res.status(500).json({ error: 'Failed to edit task', details: error.message });
  }
}


  async deleteTask(req, res) {
    try {
      const id=req.params.id
      const task = await Task.findByIdAndDelete(id);
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.json({ message: 'Task deleted' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete task', details: error.message });
    }
  }

  async markCompleted(req, res) {
    try {

      const id=req.params.id

      const task = await Task.findByIdAndUpdate(
        id,
        { status: 'Completed' },
        { new: true }
      );
      if (!task) return res.status(404).json({ error: 'Task not found' });
      res.json({ message: 'Task marked as completed', task });
    } catch (error) {
      res.status(500).json({ error: 'Failed to mark task completed', details: error.message });
    }
  }

  async listTasks(req, res) {
  try {
    const { due, status, category, labels } = req.query;

    const query = { userId: req.user.userId }; // Fixed field name (userId instead of user)

    if (status) query.status = status;
    if (category) query.categoryId = category;
    if (labels) query.labels = { $in: labels.split(',') };

    if (due === 'today') {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      query.dueDate = { $gte: start, $lt: end };
    }

    if (due === 'tomorrow') {
      const tomorrowStart = new Date();
      tomorrowStart.setDate(tomorrowStart.getDate() + 1);
      tomorrowStart.setHours(0, 0, 0, 0);

      const tomorrowEnd = new Date();
      tomorrowEnd.setDate(tomorrowEnd.getDate() + 1);
      tomorrowEnd.setHours(23, 59, 59, 999);

      query.dueDate = { $gte: tomorrowStart, $lt: tomorrowEnd };
    }

    const tasks = await Task.find(query).sort({ order: 1 });
    res.json({message:"List fetched successfully",totalCount:tasks.length,tasks });
  } catch (error) {
    res.status(500).json({ error: 'Failed to list tasks', details: error.message });
  }
}


async reorderTasks(req, res) {
  try {
    const { orderedIds } = req.body;
    const userId = req.user.userId;

    if (!Array.isArray(orderedIds)) {
      return res.status(400).json({ error: 'orderedIds must be an array' });
    }

    const bulkOps = orderedIds.map((taskId, index) => ({
      updateOne: {
        filter: { _id: taskId, userId },
        update: { order: index }
      }
    }));

    const result = await Task.bulkWrite(bulkOps);

    res.json({
      message: 'Task order updated successfully',
      modifiedCount: result.modifiedCount,
      
     });
  } catch (error) {
    res.status(500).json({ error: 'Failed to reorder tasks', details: error.message });
  }
}


}
module.exports = new TaskController();