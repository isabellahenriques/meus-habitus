const express = require('express');
const journeyController = require('../controllers/journeyController');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/start-date', authenticateToken, journeyController.setStartDate);
router.get('/catalog', authenticateToken, journeyController.getCatalog);
router.post('/days/:day/attitudes', authenticateToken, journeyController.saveDailyAttitudes);
router.get('/days/:day/checklist', authenticateToken, journeyController.getChecklist);
router.get('/progress', authenticateToken, journeyController.getProgress);

module.exports = router;
