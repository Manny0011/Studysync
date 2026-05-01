const express = require('express');
const router = express.Router();
const { getMessages, sendMessage, markRead, getPastWeeks, getUnreadCount } = require('../controllers/chat.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/messages', getMessages);
router.post('/messages', sendMessage);
router.put('/read', markRead);
router.get('/weeks', getPastWeeks);
router.get('/unread-count', getUnreadCount);

module.exports = router;
