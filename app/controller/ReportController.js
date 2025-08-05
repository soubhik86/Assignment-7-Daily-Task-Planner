const Task = require('../models/Task');
const nodemailer = require('nodemailer');
const mongoose = require('mongoose');

class ReportController {
  // Helper must be static to access from static or instance methods safely
  static msToHumanReadable(ms) {
    if (ms <= 0) return 'N/A';
    const sec = Math.floor(ms / 1000) % 60;
    const min = Math.floor(ms / (1000 * 60)) % 60;
    const hr = Math.floor(ms / (1000 * 60 * 60));
    return `${hr}h ${min}m ${sec}s`;
  }

  // 1. Task Summary for a Day or Week
  async dailySummary(req, res) {
    try {
      const { period = 'day' } = req.query;
      const userId = req.user.userId;

      let startDate, endDate;
      const now = new Date();

      if (period === 'week') {
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1);
        startDate = new Date(now.setDate(diff));
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);
      } else {
        startDate = new Date(now);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(startDate);
        endDate.setHours(23, 59, 59, 999);
      }

      const tasks = await Task.find({
        userId: new mongoose.Types.ObjectId(userId),
        dueDate: { $gte: startDate, $lte: endDate }
      });

      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(task => task.status === 'Completed').length;
      const pendingTasks = totalTasks - completedTasks;

      res.json({
        message: `Task summary for ${period}`,
        from: startDate,
        to: endDate,
        totalTasks,
        completedTasks,
        pendingTasks
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch summary', details: error.message });
    }
  }

  // 2. Task Statistics
  async taskStats(req, res) {
    try {
      const userId = req.user.userId;

      const completedTasks = await Task.find({ userId, status: 'Completed' });
      const totalCompleted = completedTasks.length;

      let totalTime = 0;
      completedTasks.forEach(task => {
        if (task.updatedAt && task.createdAt) {
          totalTime += task.updatedAt.getTime() - task.createdAt.getTime();
        }
      });

      const avgCompletionTimeMs = totalCompleted ? totalTime / totalCompleted : 0;
      const totalTasksCount = await Task.countDocuments({ userId });
      const completionRate = totalTasksCount ? (totalCompleted / totalTasksCount) * 100 : 0;

      res.json({
        totalTasks: totalTasksCount,
        totalCompleted,
        completionRate: completionRate.toFixed(2) + '%',
        avgCompletionTimeMs,
        avgCompletionTimeHuman: ReportController.msToHumanReadable(avgCompletionTimeMs)
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch task statistics', details: error.message });
    }
  }

  // 3. Send Daily/Weekly Task Summary Email
  async sendEmailSummary(req, res) {
  try {
    const { period = 'day' } = req.body;
    const userId = req.user.userId;

    let startDate, endDate;
    const now = new Date();

    if (period === 'week') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      startDate = new Date(now.setDate(diff));
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    } else {
      startDate = new Date(now);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setHours(23, 59, 59, 999);
    }

    const tasks = await Task.find({
      userId,
      dueDate: { $gte: startDate, $lte: endDate }
    });

    const overdueTasks = tasks.filter(t => t.status !== 'Completed' && t.dueDate < new Date());
    const upcomingTasks = tasks.filter(t => t.status !== 'Completed' && t.dueDate >= new Date());
    const completedTasks = tasks.filter(t => t.status === 'Completed');

    const html = `
      <h2>Task Summary (${period.toUpperCase()})</h2>
      <p>Here is your task summary from <strong>${startDate.toDateString()}</strong> to <strong>${endDate.toDateString()}</strong>.</p>

      <table style="border-collapse: collapse; width: 100%; max-width: 600px;">
        <thead>
          <tr style="background-color: #f4f4f4;">
            <th style="border: 1px solid #ddd; padding: 8px; text-align: left;">Status</th>
            <th style="border: 1px solid #ddd; padding: 8px; text-align: right;">Count</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">Overdue Tasks</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right; color: red;">${overdueTasks.length}</td>
          </tr>
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">Upcoming Tasks</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right; color: orange;">${upcomingTasks.length}</td>
          </tr>
          <tr>
            <td style="border: 1px solid #ddd; padding: 8px;">Completed Tasks</td>
            <td style="border: 1px solid #ddd; padding: 8px; text-align: right; color: green;">${completedTasks.length}</td>
          </tr>
        </tbody>
      </table>

      <p>Keep up the great work!</p>
      <p><em>Task Planner Team</em></p>
    `;

    let transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_FROM,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    await transporter.sendMail({
      from: `"Task Planner" <${process.env.EMAIL_FROM}>`,
      to: req.user.email,
      subject: `Your ${period} Task Summary`,
      html
    });

    res.json({ message: `Summary email sent to ${req.user.email}` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send email summary', details: error.message });
  }
}

}

module.exports = new ReportController();
