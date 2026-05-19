const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {
  getAllStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deleteStaff,
  getStaffStats
} = require('../controllers/staffController');

router.use(protect);

router.get('/stats', getStaffStats);
router.get('/', getAllStaff);
router.get('/:id', getStaffById);
router.post('/', createStaff);
router.put('/:id', updateStaff);
router.delete('/:id', deleteStaff);

module.exports = router;