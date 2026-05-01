const Learning = require('../models/Learning.model');

// GET /api/v1/learnings?tag=xyz
const getLearnings = async (req, res) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.tag) filter.tags = req.query.tag;
    const learnings = await Learning.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(learnings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/learnings/friend — friend ki learnings (read-only)
const getFriendLearnings = async (req, res) => {
  try {
    if (!req.user.friendId) return res.json([]);
    const filter = { userId: req.user.friendId };
    if (req.query.tag) filter.tags = req.query.tag;
    const learnings = await Learning.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(learnings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/v1/learnings
const createLearning = async (req, res) => {
  try {
    const { topic, content, tags, date } = req.body;
    if (!topic?.trim() || !content?.trim())
      return res.status(400).json({ message: 'Topic and content required' });

    const learning = await Learning.create({
      userId: req.user._id,
      topic: topic.trim(),
      content: content.trim(),
      tags: (tags || []).map(t => t.trim()).filter(Boolean).slice(0, 10),
      date: date || new Date().toISOString().split('T')[0],
    });
    res.status(201).json(learning);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/v1/learnings/:id
const deleteLearning = async (req, res) => {
  try {
    await Learning.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/learnings/tags — all unique tags for the user
const getTags = async (req, res) => {
  try {
    const docs = await Learning.find({ userId: req.user._id }, 'tags');
    const tags = [...new Set(docs.flatMap(d => d.tags))].sort();
    res.json(tags);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getLearnings, getFriendLearnings, createLearning, deleteLearning, getTags };
