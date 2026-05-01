const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, maxlength: 500 },
  isRead: { type: Boolean, default: false },
  weekId: { type: String, required: true }, // format: '2026-W18'
}, { timestamps: true });

chatMessageSchema.index({ weekId: 1, createdAt: 1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
