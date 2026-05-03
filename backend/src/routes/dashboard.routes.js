const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getWeeklyChart, getActivityFeed,
  getCurrentLeaderboard, getLeaderboardHistory, updateGoals, getCalendarData, getPastDayDashboard
} = require('../controllers/dashboard.controller');
const { protect } = require('../middleware/auth.middleware');
const User = require('../models/User.model');

router.use(protect);
router.get('/stats', getDashboardStats);
router.get('/weekly-chart', getWeeklyChart);
router.get('/activity-feed', getActivityFeed);
router.get('/calendar', getCalendarData);
router.put('/goals', updateGoals);
router.get('/goals', async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      dailyGoalHours: user.dailyGoalHours || 5,
      dailyGoalTopics: user.dailyGoalTopics || 3,
      weeklyGoalHours: user.weeklyGoalHours || 30,
      weeklyGoalTopics: user.weeklyGoalTopics || 20,
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});
router.get('/past', getPastDayDashboard);
router.get('/leaderboard/current', getCurrentLeaderboard);
router.get('/leaderboard/history', getLeaderboardHistory);

module.exports = router;
