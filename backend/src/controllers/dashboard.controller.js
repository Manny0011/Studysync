const StudyLog = require('../models/StudyLog.model');
const Streak = require('../models/Streak.model');
const User = require('../models/User.model');
const LeaderboardHistory = require('../models/LeaderboardHistory.model');
const { getWeekBounds, getCurrentWeekId, calcLeaderboardScore } = require('../utils/leaderboard.utils');

const getUserStats = async (userId, user) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const { start: weekStart, end: weekEnd } = getWeekBounds();

  const [todayLogs, weekLogs, allLogs, streak] = await Promise.all([
    StudyLog.find({ userId, date: { $gte: today, $lt: tomorrow } }),
    StudyLog.find({ userId, date: { $gte: weekStart, $lte: weekEnd } }),
    StudyLog.find({ userId }),
    Streak.findOne({ userId }),
  ]);

  const todayHours = todayLogs.reduce((sum, l) => sum + l.hours, 0);
  const todayTopics = [...new Set(todayLogs.map(l => l.topic))].length;
  const weekHours = weekLogs.reduce((sum, l) => sum + l.hours, 0);
  const weekTopics = [...new Set(weekLogs.map(l => l.topic))].length;
  const allTimeHours = allLogs.reduce((sum, l) => sum + l.hours, 0);

  // Episode progress — daily (aaj ke logs se)
  const episodeProgress = {};
  const activityCount = user.activityCount || 9;
  for (let i = 1; i <= activityCount; i++) {
    const epLogs = todayLogs.filter(l => l.episodeNo === i);
    episodeProgress[`ep${i}`] = epLogs.length > 0 ? 'completed' : 'not_started';
  }

  // Goal completion
  const dailyGoalHours = user.dailyGoalHours || 5;
  const dailyGoalTopics = user.dailyGoalTopics || 3;
  const dailyCompletion = Math.min(100, Math.round((todayHours / dailyGoalHours) * 100));

  const weeklyGoalHours = user.weeklyGoalHours || 30;
  const weeklyCompletion = Math.min(100, Math.round((weekHours / weeklyGoalHours) * 100));

  const loggedToday = todayLogs.length > 0;

  return {
    todayHours: Math.round(todayHours * 10) / 10,
    todayTopics,
    todayLogs,
    weekHours: Math.round(weekHours * 10) / 10,
    weekTopics,
    allTimeHours: Math.round(allTimeHours * 10) / 10,
    currentStreak: streak?.currentStreak || 0,
    longestStreak: streak?.longestStreak || 0,
    freezeUsed: streak?.freezeUsed || false,
    episodeProgress,
    dailyCompletion,
    weeklyCompletion,
    loggedToday,
    activityCount: user.activityCount || 9,
  };
};

// GET /api/v1/dashboard/stats
const getDashboardStats = async (req, res) => {
  try {
    const me = await User.findById(req.user._id);
    const myStats = await getUserStats(req.user._id, me);

    let friendStats = null;
    if (req.user.friendId) {
      const friend = await User.findById(req.user.friendId);
      friendStats = await getUserStats(req.user.friendId, friend);
      friendStats.name = friend.name;
    }

    res.json({ myStats, friendStats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/dashboard/weekly-chart
const getWeeklyChart = async (req, res) => {
  try {
    const { start: weekStart } = getWeekBounds();
    const result = [];

    for (let i = 0; i < 7; i++) {
      const day = new Date(weekStart);
      day.setDate(day.getDate() + i);
      const nextDay = new Date(day);
      nextDay.setDate(nextDay.getDate() + 1);

      const [myLogs, friendLogs] = await Promise.all([
        StudyLog.find({ userId: req.user._id, date: { $gte: day, $lt: nextDay } }),
        req.user.friendId
          ? StudyLog.find({ userId: req.user.friendId, date: { $gte: day, $lt: nextDay } })
          : Promise.resolve([]),
      ]);

      result.push({
        date: day.toISOString().split('T')[0],
        myHours: Math.round(myLogs.reduce((s, l) => s + l.hours, 0) * 10) / 10,
        friendHours: Math.round(friendLogs.reduce((s, l) => s + l.hours, 0) * 10) / 10,
      });
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/dashboard/activity-feed
const getActivityFeed = async (req, res) => {
  try {
    const userIds = [req.user._id];
    if (req.user.friendId) userIds.push(req.user.friendId);

    const logs = await StudyLog.find({ userId: { $in: userIds } })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('userId', 'name');

    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/leaderboard/current
const getCurrentLeaderboard = async (req, res) => {
  try {
    if (!req.user.friendId) return res.json(null);

    const { start: weekStart, end: weekEnd } = getWeekBounds();
    const [myLogs, friendLogs, myStreak, friendStreak] = await Promise.all([
      StudyLog.find({ userId: req.user._id, date: { $gte: weekStart, $lte: weekEnd } }),
      StudyLog.find({ userId: req.user.friendId, date: { $gte: weekStart, $lte: weekEnd } }),
      Streak.findOne({ userId: req.user._id }),
      Streak.findOne({ userId: req.user.friendId }),
    ]);

    const myHours = myLogs.reduce((s, l) => s + l.hours, 0);
    const friendHours = friendLogs.reduce((s, l) => s + l.hours, 0);
    const myTopics = [...new Set(myLogs.map(l => l.topic))].length;
    const friendTopics = [...new Set(friendLogs.map(l => l.topic))].length;
    const myStreakVal = myStreak?.currentStreak || 0;
    const friendStreakVal = friendStreak?.currentStreak || 0;

    const myScore = calcLeaderboardScore(myHours, myTopics, myStreakVal);
    const friendScore = calcLeaderboardScore(friendHours, friendTopics, friendStreakVal);

    const friend = await User.findById(req.user.friendId);

    res.json({
      me: { score: myScore, hours: Math.round(myHours * 10) / 10, topics: myTopics, streak: myStreakVal },
      friend: { name: friend.name, score: friendScore, hours: Math.round(friendHours * 10) / 10, topics: friendTopics, streak: friendStreakVal },
      weekId: getCurrentWeekId(),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/leaderboard/history
const getLeaderboardHistory = async (req, res) => {
  try {
    const history = await LeaderboardHistory.find().sort({ weekId: -1 }).limit(4);
    res.json(history);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/v1/dashboard/goals
const updateGoals = async (req, res) => {
  try {
    const { dailyGoalHours, dailyGoalTopics, weeklyGoalHours, weeklyGoalTopics } = req.body;
    const user = await User.findById(req.user._id);
    if (dailyGoalHours) user.dailyGoalHours = dailyGoalHours;
    if (dailyGoalTopics) user.dailyGoalTopics = dailyGoalTopics;
    if (weeklyGoalHours) user.weeklyGoalHours = weeklyGoalHours;
    if (weeklyGoalTopics) user.weeklyGoalTopics = weeklyGoalTopics;
    await user.save();
    res.json({ message: 'Goals updated', user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/dashboard/calendar?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
const getCalendarData = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    if (!startDate || !endDate) return res.status(400).json({ message: 'startDate and endDate required' });

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const logs = await StudyLog.find({
      userId: req.user._id,
      date: { $gte: start, $lte: end },
    });

    // Group by date string
    const result = {};
    for (const log of logs) {
      const dateStr = new Date(log.date).toISOString().split('T')[0];
      if (!result[dateStr]) result[dateStr] = { hours: 0, topics: 0 };
      result[dateStr].hours = Math.round((result[dateStr].hours + log.hours) * 10) / 10;
      result[dateStr].topics++;
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/v1/dashboard/past?date=YYYY-MM-DD
const getPastDayDashboard = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: 'date query param required (YYYY-MM-DD)' });

    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(23, 59, 59, 999);

    const me = await User.findById(req.user._id);

    const [myLogs, myStreak] = await Promise.all([
      StudyLog.find({ userId: req.user._id, date: { $gte: dayStart, $lte: dayEnd } }),
      Streak.findOne({ userId: req.user._id }),
    ]);

    let friendData = null;
    if (req.user.friendId) {
      const friend = await User.findById(req.user.friendId);
      const [friendLogs] = await Promise.all([
        StudyLog.find({ userId: req.user.friendId, date: { $gte: dayStart, $lte: dayEnd } }),
      ]);
      friendData = {
        name: friend.name,
        hours: Math.round(friendLogs.reduce((s, l) => s + l.hours, 0) * 10) / 10,
        topics: [...new Set(friendLogs.map(l => l.topic))].length,
        logs: friendLogs,
      };
    }

    res.json({
      date,
      me: {
        name: me.name,
        hours: Math.round(myLogs.reduce((s, l) => s + l.hours, 0) * 10) / 10,
        topics: [...new Set(myLogs.map(l => l.topic))].length,
        logs: myLogs,
        streak: myStreak?.currentStreak || 0,
      },
      friend: friendData,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getDashboardStats, getWeeklyChart, getActivityFeed, getCurrentLeaderboard, getLeaderboardHistory, updateGoals, getCalendarData, getPastDayDashboard };
