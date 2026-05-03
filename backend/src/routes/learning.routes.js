const express = require('express');
const router = express.Router();
const { getLearnings, getFriendLearnings, createLearning, deleteLearning, getTags } = require('../controllers/learning.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/tags', getTags);
router.get('/friend', getFriendLearnings);
router.get('/', getLearnings);
router.post('/', createLearning);
router.delete('/:id', deleteLearning);

module.exports = router;
