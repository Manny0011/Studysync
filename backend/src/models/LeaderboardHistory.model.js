const mongoose = require('mongoose');

const leaderboardHistorySchema = new mongoose.Schema({
  weekId: { type: String, required: true, unique: true },
  user1Id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  user2Id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  user1Score: { type: Number, default: 0 },
  user2Score: { type: Number, default: 0 },
  winnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

module.exports = mongoose.model('LeaderboardHistory', leaderboardHistorySchema);
