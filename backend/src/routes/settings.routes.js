const express = require('express');
const router = express.Router();
const { getActivityCount, setActivityCount } = require('../controllers/settings.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);
router.get('/activity-count', getActivityCount);
router.put('/activity-count', setActivityCount);

module.exports = router;
