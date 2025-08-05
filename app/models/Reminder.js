const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['once', 'daily', 'weekly'], required: true },
  time: { type: Date, required: true },
  repeat: { type: String, enum: ['daily', 'weekly', null], default: null }
},{ timestamps: true,versionKey:false });

module.exports = mongoose.model('Reminder', reminderSchema);
