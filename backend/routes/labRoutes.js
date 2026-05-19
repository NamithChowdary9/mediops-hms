const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { getAllTests, createTest, updateTest, deleteTest, getLabStats } = require('../controllers/labController');

router.use(protect);
router.get('/stats', getLabStats);
router.get('/', getAllTests);
router.post('/', createTest);
router.put('/:id', updateTest);
router.delete('/:id', deleteTest);

module.exports = router;