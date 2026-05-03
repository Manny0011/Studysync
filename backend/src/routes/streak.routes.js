const express = require('express');
const router = express.Router();
const { getMyStreak, getFriendStreak, useFreeze } = require('../controllers/streak.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/me', getMyStreak);
router.get('/friend', getFriendStreak);
router.post('/freeze', useFreeze);

module.exports = router;
