const mongoose = require('mongoose');

const timetableSlotSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  label: { type: String, required: true, trim: true },
  isFixed: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  forDate: { type: Date, default: null }, // only for one-off tasks
}, { timestamps: true });

module.exports = mongoose.model('TimetableSlot', timetableSlotSchema);
