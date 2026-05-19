const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { getAllBills, createBill, updateBill, deleteBill, getBillingStats } = require('../controllers/billingController');

router.use(protect);
router.get('/stats', getBillingStats);
router.get('/', getAllBills);
router.post('/', createBill);
router.put('/:id', updateBill);
router.delete('/:id', deleteBill);

module.exports = router;