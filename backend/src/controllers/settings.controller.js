const User = require('../models/User.model');

// GET /api/v1/settings/activity-count
const getActivityCount = async (req, res) => {
  try {
    res.json({ activityCount: req.user.activityCount || 9 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/v1/settings/activity-count
// Updates BOTH users (me + friend) so they stay in sync
const setActivityCount = async (req, res) => {
  try {
    const { activityCount } = req.body;
    if (!activityCount || activityCount < 1 || activityCount > 30)
      return res.status(400).json({ message: 'activityCount must be 1–30' });

    // Update my count
    await User.findByIdAndUpdate(req.user._id, { activityCount });

    // Update friend's count too — so both always match
    if (req.user.friendId) {
      await User.findByIdAndUpdate(req.user.friendId, { activityCount });
    }

    res.json({ activityCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getActivityCount, setActivityCount };
