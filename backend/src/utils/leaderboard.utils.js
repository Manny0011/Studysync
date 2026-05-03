const { getISOWeek, getYear, startOfWeek, endOfWeek } = require('date-fns');

const getCurrentWeekId = () => {
  const now = new Date();
  const year = getYear(now);
  const week = getISOWeek(now);
  return `${year}-W${String(week).padStart(2, '0')}`;
};

const getWeekBounds = (date = new Date()) => {
  const start = startOfWeek(date, { weekStartsOn: 1 }); // Monday
  const end = endOfWeek(date, { weekStartsOn: 1 });   // Sunday
  return { start, end };
};

const calcLeaderboardScore = (weeklyHours, weeklyTopics, currentStreak) => {
  const score = (weeklyHours * 2) + (weeklyTopics * 1) + (currentStreak * 0.5);
  return Math.round(score * 10) / 10;
};

module.exports = { getCurrentWeekId, getWeekBounds, calcLeaderboardScore };
