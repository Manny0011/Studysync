const express = require('express');
const router = express.Router();
const { getGoals, createGoal, toggleGoal, deleteGoal } = require('../controllers/goal.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/', getGoals);
router.post('/', createGoal);
router.patch('/:id/toggle', toggleGoal);
router.delete('/:id', deleteGoal);

module.exports = router;
