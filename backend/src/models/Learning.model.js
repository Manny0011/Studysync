const mongoose = require('mongoose');

const learningSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String, required: true, trim: true, maxlength: 200 },
  content: { type: String, required: true, trim: true, maxlength: 2000 },
  tags: [{ type: String, trim: true, maxlength: 50 }],
  date: { type: String, required: true }, // 'YYYY-MM-DD'
}, { timestamps: true });

learningSchema.index({ userId: 1, createdAt: -1 });
learningSchema.index({ userId: 1, tags: 1 });

module.exports = mongoose.model('Learning', learningSchema);
