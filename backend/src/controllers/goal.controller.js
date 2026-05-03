const Goal = require('../models/Goal.model');

const today = () => new Date().toISOString().split('T')[0];

// GET /api/v1/goals  — sirf aaj ke goals (midnight auto-clear)
const getGoals = async (req, res) => {
  try {
    const todayStr = today();
    const goals = await Goal.find({ userId: req.user._id, date: todayStr })
      .sort({ createdAt: -1 });
    res.json(goals);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/v1/goals
const createGoal = async (req, res) => {
  try {
    const { text, date } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: 'Text required' });
    const goal = await Goal.create({
      userId: req.user._id,
      text: text.trim(),
      done: false,
      date: date || today(),
    });
    res.status(201).json(goal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/v1/goals/:id/toggle
const toggleGoal = async (req, res) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ message: 'Not found' });
    goal.done = !goal.done;
    await goal.save();
    res.json(goal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/v1/goals/:id
const deleteGoal = async (req, res) => {
  try {
    await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getGoals, createGoal, toggleGoal, deleteGoal };
