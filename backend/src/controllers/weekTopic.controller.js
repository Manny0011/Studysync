const WeekTopic = require('../models/WeekTopic.model');
const Goal = require('../models/Goal.model');

// Helper: Monday of current week
function getWeekStart() {
  const today = new Date();
  const day = today.getDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diff);
  return monday.toISOString().split('T')[0];
}

function getWeekEnd() {
  const monday = new Date(getWeekStart());
  monday.setDate(monday.getDate() + 6);
  return monday.toISOString().split('T')[0];
}

// GET /api/v1/goals/week-topics — is hafte ke saare topics
const getWeekTopics = async (req, res) => {
  try {
    const weekStart = getWeekStart();
    const weekEnd = getWeekEnd();
    const topics = await WeekTopic.find({
      userId: req.user._id,
      date: { $gte: weekStart, $lte: weekEnd },
    }).sort({ date: 1, createdAt: 1 });
    res.json(topics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/v1/goals/week-topics — topic add karo + goal bhi banao
const createWeekTopic = async (req, res) => {
  try {
    const { topic, notes, date } = req.body;
    if (!topic?.trim()) return res.status(400).json({ message: 'Topic required' });

    const topicDate = date || new Date().toISOString().split('T')[0];

    // Goal bhi create karo (linked)
    const goal = await Goal.create({
      userId: req.user._id,
      text: `📌 Topic: ${topic.trim()}`,
      done: false,
      date: topicDate,
    });

    const weekTopic = await WeekTopic.create({
      userId: req.user._id,
      topic: topic.trim(),
      notes: notes?.trim() || '',
      date: topicDate,
      goalId: goal._id,
    });

    res.status(201).json(weekTopic);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/v1/goals/week-topics/:id — topic + linked goal dono delete karo
const deleteWeekTopic = async (req, res) => {
  try {
    const wt = await WeekTopic.findOne({ _id: req.params.id, userId: req.user._id });
    if (!wt) return res.status(404).json({ message: 'Not found' });

    // Linked goal bhi delete karo
    if (wt.goalId) {
      await Goal.findByIdAndDelete(wt.goalId);
    }
    await WeekTopic.deleteOne({ _id: wt._id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getWeekTopics, createWeekTopic, deleteWeekTopic };
