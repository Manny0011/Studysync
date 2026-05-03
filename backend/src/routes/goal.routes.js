const express = require('express');
const router = express.Router();
const { getGoals, createGoal, toggleGoal, deleteGoal } = require('../controllers/goal.controller');
const { getWeekTopics, createWeekTopic, deleteWeekTopic } = require('../controllers/weekTopic.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);

// Week topics routes (before /:id to avoid conflict)
router.get('/week-topics', getWeekTopics);
router.post('/week-topics', createWeekTopic);
router.delete('/week-topics/:id', deleteWeekTopic);

// Regular goal routes
router.get('/', getGoals);
router.post('/', createGoal);
router.patch('/:id/toggle', toggleGoal);
router.delete('/:id', deleteGoal);

module.exports = router;
