const Medicine = require('../models/Medicine');
const StockReturn = require('../models/StockReturn');

const getAllMedicines = async (req, res) => {
  try {
    const { search, category, status } = req.query;
    let query = {};
    if (search) query.name = { $regex: search, $options: 'i' };
    if (category) query.category = category;
    if (status) query.status = status;
    const medicines = await Medicine.find(query).sort({ createdAt: -1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json(medicine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteMedicine = async (req, res) => {
  try {
    await Medicine.findByIdAndDelete(req.params.id);
    res.json({ message: 'Medicine deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getInventoryStats = async (req, res) => {
  try {
    const total = await Medicine.countDocuments();
    const lowStock = await Medicine.countDocuments({ status: 'low_stock' });
    const expired = await Medicine.countDocuments({ status: 'expired' });
    const outOfStock = await Medicine.countDocuments({ status: 'out_of_stock' });
    const totalValue = await Medicine.aggregate([
      { $group: { _id: null, total: { $sum: { $multiply: ['$quantity', '$purchasePrice'] } } } }
    ]);
    res.json({
      total,
      lowStock,
      expired,
      outOfStock,
      totalValue: totalValue[0]?.total || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createStockReturn = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.body.medicine);
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    const returnRequest = await StockReturn.create({
      ...req.body,
      medicineName: medicine.name,
      batchNumber: medicine.batchNumber,
      supplier: medicine.supplier,
      refundAmount: req.body.quantity * medicine.purchasePrice,
      requestedBy: req.user._id
    });
    res.status(201).json(returnRequest);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllReturns = async (req, res) => {
  try {
    const returns = await StockReturn.find()
      .populate('medicine', 'name category')
      .populate('requestedBy', 'name')
      .sort({ createdAt: -1 });
    res.json(returns);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateReturnStatus = async (req, res) => {
  try {
    const returnItem = await StockReturn.findByIdAndUpdate(
      req.params.id,
      {
        status: req.body.status,
        approvedBy: req.user._id,
        approvedAt: new Date()
      },
      { new: true }
    );
    if (req.body.status === 'approved') {
      await Medicine.findByIdAndUpdate(
        returnItem.medicine,
        { $inc: { quantity: -returnItem.quantity } }
      );
    }
    res.json(returnItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllMedicines,
  addMedicine,
  updateMedicine,
  deleteMedicine,
  getInventoryStats,
  createStockReturn,
  getAllReturns,
  updateReturnStatus
};