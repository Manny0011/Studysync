const ChatMessage = require('../models/ChatMessage.model');
const { getCurrentWeekId } = require('../utils/leaderboard.utils');

// GET /api/v1/chat/messages?week=
const getMessages = async (req, res) => {
  try {
    if (!req.user.friendId) return res.json([]);
    const weekId = req.query.week || getCurrentWeekId();
    const messages = await ChatMessage.find({
      weekId,
      $or: [
        { senderId: req.user._id, receiverId: req.user.friendId },
        { senderId: req.user.friendId, receiverId: req.user._id },
      ],
    })
      .sort({ createdAt: 1 })
      .populate('senderId', 'name');
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/v1/chat/messages
const sendMessage = async (req, res) => {
  try {
    if (!req.user.friendId) return res.status(400).json({ message: 'No friend connected' });
    const { text } = req.body;
    if (!text || text.trim().length === 0) return res.status(400).json({ message: 'Message cannot be empty' });
    if (text.length > 500) return res.status(400).json({ message: 'Message too long' });

    const message = await ChatMessage.create({
      senderId: req.user._id,
      receiverId: req.user.friendId,
      text: text.trim(),
      weekId: getCurrentWeekId(),
    });

    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/v1/chat/read
const markRead = async (req, res) => {
  try {
    await ChatMessage.updateMany(
      { receiverId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ message: 'Messages marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/chat/weeks
const getPastWeeks = async (req, res) => {
  try {
    const currentWeek = getCurrentWeekId();
    const weeks = await ChatMessage.distinct('weekId');
    const past = weeks.filter(w => w !== currentWeek).sort().reverse();
    res.json(past);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/chat/unread-count
const getUnreadCount = async (req, res) => {
  try {
    const count = await ChatMessage.countDocuments({ receiverId: req.user._id, isRead: false });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getMessages, sendMessage, markRead, getPastWeeks, getUnreadCount };
