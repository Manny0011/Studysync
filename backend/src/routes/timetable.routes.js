const express = require('express');
const router = express.Router();
const {
  getSlots, createSlot, updateSlot, deleteSlot,
  getTicks, toggleTick, getFriendTicks, getWeekTicks, getMonthTicks, getFriendMonthTicks
} = require('../controllers/timetable.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/slots', getSlots);
router.post('/slots', createSlot);
router.put('/slots/:id', updateSlot);
router.delete('/slots/:id', deleteSlot);
router.get('/ticks', getTicks);
router.post('/ticks', toggleTick);
router.get('/friend', getFriendTicks);
router.get('/week', getWeekTicks);
router.get('/month', getMonthTicks);
router.get('/month/friend', getFriendMonthTicks);

module.exports = router;
