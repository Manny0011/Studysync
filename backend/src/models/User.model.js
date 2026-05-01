const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  friendId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  dailyGoalHours: { type: Number, default: 5 },
  dailyGoalTopics: { type: Number, default: 3 },
  weeklyGoalHours: { type: Number, default: 30 },
  weeklyGoalTopics: { type: Number, default: 20 },
  activityCount: { type: Number, default: 9, min: 1, max: 30 }, // synced between both users
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
