const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { getAllBeds, createBed, updateBed, deleteBed, getBedStats } = require('../controllers/bedController');

router.use(protect);
router.get('/stats', getBedStats);
router.get('/', getAllBeds);
router.post('/', createBed);
router.put('/:id', updateBed);
router.delete('/:id', deleteBed);

module.exports = router;