const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { aiChat } = require('../controllers/aiController');

router.use(protect);
router.post('/chat', aiChat);

module.exports = router;