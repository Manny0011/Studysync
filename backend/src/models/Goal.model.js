const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, trim: true, maxlength: 300 },
  done: { type: Boolean, default: false },
  date: { type: String, required: true }, // 'YYYY-MM-DD' — jo din add kiya
}, { timestamps: true });

goalSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('Goal', goalSchema);
