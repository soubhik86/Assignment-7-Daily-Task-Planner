const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  title: String,
  description: String,
  priority: { type: String, enum: ['Low', 'Medium', 'High'] },
  dueDate: Date,
  status: { type: String, default: 'Pending' },
  categoryId: mongoose.Schema.Types.ObjectId,
  labels: [String],
  order: Number
},{ timestamps: true,versionKey:false });

module.exports = mongoose.model('Task', taskSchema);
