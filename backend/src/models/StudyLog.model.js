const mongoose = require('mongoose');

const studyLogSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String, required: true, trim: true },
  hours: { type: Number, required: true, min: 0.5, max: 12 },
  episodeNo: { type: Number, min: 1, max: 9 },
  note: { type: String, maxlength: 300, default: '' },
  date: { type: Date, required: true },
}, { timestamps: true });

studyLogSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('StudyLog', studyLogSchema);
