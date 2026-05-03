const mongoose = require('mongoose');

const timetableTickSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  slotId: { type: mongoose.Schema.Types.ObjectId, ref: 'TimetableSlot', required: true },
  date: { type: Date, required: true },
  ticked: { type: Boolean, default: false },
}, { timestamps: true });

timetableTickSchema.index({ userId: 1, date: 1 });
timetableTickSchema.index({ userId: 1, slotId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('TimetableTick', timetableTickSchema);
