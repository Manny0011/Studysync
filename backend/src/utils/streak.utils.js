const Streak = require('../models/Streak.model');

const updateStreak = async (userId) => {
  let streak = await Streak.findOne({ userId });

  if (!streak) {
    streak = await Streak.create({ userId, currentStreak: 1, longestStreak: 1, lastLoggedDate: new Date() });
    return streak;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastLogged = streak.lastLoggedDate ? new Date(streak.lastLoggedDate) : null;
  if (lastLogged) lastLogged.setHours(0, 0, 0, 0);

  const todayStr = today.toDateString();
  const lastStr = lastLogged ? lastLogged.toDateString() : null;

  if (lastStr === todayStr) return streak; // Already updated today

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (lastStr === yesterday.toDateString()) {
    streak.currentStreak += 1;
  } else {
    // Check if freeze was used
    if (streak.freezeUsed) {
      streak.currentStreak += 1; // freeze saved the streak
    } else {
      streak.currentStreak = 1; // reset
    }
  }

  if (streak.currentStreak > streak.longestStreak) {
    streak.longestStreak = streak.currentStreak;
  }

  streak.lastLoggedDate = new Date();
  await streak.save();
  return streak;
};

const resetWeeklyFreeze = async () => {
  // Every Monday, reset freeze for all users
  await Streak.updateMany({}, { $set: { freezeUsed: false } });
  console.log('✅ Weekly streak freezes reset');
};

module.exports = { updateStreak, resetWeeklyFreeze };
