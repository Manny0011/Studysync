const StudyLog = require('../models/StudyLog.model');
const { updateStreak } = require('../utils/streak.utils');
const { getWeekBounds } = require('../utils/leaderboard.utils');

// GET /api/v1/logs
const getLogs = async (req, res) => {
  try {
    const { date, week } = req.query;
    let filter = { userId: req.user._id };

    if (date) {
      const d = new Date(date);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      filter.date = { $gte: d, $lt: next };
    } else if (week === 'current') {
      const { start, end } = getWeekBounds();
      filter.date = { $gte: start, $lte: end };
    }

    const logs = await StudyLog.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/logs/friend
const getFriendLogs = async (req, res) => {
  try {
    if (!req.user.friendId) return res.json([]);
    const { date, week } = req.query;
    let filter = { userId: req.user.friendId };

    if (date) {
      const d = new Date(date);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      filter.date = { $gte: d, $lt: next };
    } else if (week === 'current') {
      const { start, end } = getWeekBounds();
      filter.date = { $gte: start, $lte: end };
    }

    const logs = await StudyLog.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/v1/logs
const createLog = async (req, res) => {
  try {
    const { topic, hours, episodeNo, note, date } = req.body;

    if (!topic || !hours || !date)
      return res.status(400).json({ message: 'Topic, hours, and date are required' });

    const log = await StudyLog.create({
      userId: req.user._id,
      topic,
      hours,
      episodeNo,
      note,
      date: new Date(date),
    });

    // Update streak
    const streak = await updateStreak(req.user._id);

    res.status(201).json({ log, streak });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/v1/logs/:id
const updateLog = async (req, res) => {
  try {
    const log = await StudyLog.findById(req.params.id);
    if (!log) return res.status(404).json({ message: 'Log not found' });
    if (log.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Cannot edit friend\'s log' });

    const { topic, hours, episodeNo, note } = req.body;
    if (topic) log.topic = topic;
    if (hours) log.hours = hours;
    if (episodeNo !== undefined) log.episodeNo = episodeNo;
    if (note !== undefined) log.note = note;

    await log.save();
    res.json(log);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/v1/logs/:id
const deleteLog = async (req, res) => {
  try {
    const log = await StudyLog.findById(req.params.id);
    if (!log) return res.status(404).json({ message: 'Log not found' });
    if (log.userId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Cannot delete friend\'s log' });

    await log.deleteOne();
    res.json({ message: 'Log deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getLogs, getFriendLogs, createLog, updateLog, deleteLog };
