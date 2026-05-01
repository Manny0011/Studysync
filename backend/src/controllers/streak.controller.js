const Streak = require('../models/Streak.model');

// GET /api/v1/streak/me
const getMyStreak = async (req, res) => {
  try {
    const streak = await Streak.findOne({ userId: req.user._id });
    res.json(streak || { currentStreak: 0, longestStreak: 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/streak/friend
const getFriendStreak = async (req, res) => {
  try {
    if (!req.user.friendId) return res.json({ currentStreak: 0, longestStreak: 0 });
    const streak = await Streak.findOne({ userId: req.user.friendId });
    res.json(streak || { currentStreak: 0, longestStreak: 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/v1/streak/freeze
const useFreeze = async (req, res) => {
  try {
    const streak = await Streak.findOne({ userId: req.user._id });
    if (!streak) return res.status(404).json({ message: 'Streak not found' });
    if (streak.freezeUsed) return res.status(400).json({ message: 'Freeze already used this week' });

    streak.freezeUsed = true;
    await streak.save();
    res.json({ message: 'Streak freeze activated!', streak });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getMyStreak, getFriendStreak, useFreeze };
