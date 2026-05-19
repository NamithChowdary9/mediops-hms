const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {
  getAllMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine,
  getInventoryStats,
  createStockReturn,
  getAllReturns,
  updateReturnStatus
} = require('../controllers/inventoryController');

router.use(protect);

router.get('/stats', getInventoryStats);
router.get('/', getAllMedicines);
router.post('/', addMedicine);
router.put('/:id', updateMedicine);
router.delete('/:id', deleteMedicine);

router.get('/returns', getAllReturns);
router.post('/returns', createStockReturn);
router.put('/returns/:id', updateReturnStatus);

module.exports = router;