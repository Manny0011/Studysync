const mongoose = require('mongoose');

const weekTopicSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String, required: true, trim: true, maxlength: 200 },
  notes: { type: String, trim: true, maxlength: 500, default: '' },
  date: { type: String, required: true }, // 'YYYY-MM-DD'
  goalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Goal', default: null }, // linked goal
}, { timestamps: true });

weekTopicSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('WeekTopic', weekTopicSchema);
