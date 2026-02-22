const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const auth = require('../middleware/auth');

// All AI routes require authentication (protects against unauthorized API consumption)
router.use(auth);

router.post('/generate-description', aiController.generateTaskDescription);
router.post('/suggest-priority', aiController.suggestPriority);
router.post('/generate-summary', aiController.generateProjectSummary);

module.exports = router;
