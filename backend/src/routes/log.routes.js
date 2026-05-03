const express = require('express');
const router = express.Router();
const { getLogs, getFriendLogs, createLog, updateLog, deleteLog } = require('../controllers/log.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/', getLogs);
router.get('/friend', getFriendLogs);
router.post('/', createLog);
router.put('/:id', updateLog);
router.delete('/:id', deleteLog);

module.exports = router;
