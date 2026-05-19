const Bill = require('../models/Bill');
const Patient = require('../models/Patient');

const getAllBills = async (req, res) => {
  try {
    const { search, status, method } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { billNumber: { $regex: search, $options: 'i' } },
        { patientName: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) query.paymentStatus = status;
    if (method) query.paymentMethod = method;
    const bills = await Bill.find(query)
      .populate('patient', 'name patientId phone')
      .sort({ createdAt: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBill = async (req, res) => {
  try {
    const patient = await Patient.findById(req.body.patient);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    const subtotal = req.body.items.reduce((sum, item) => sum + item.total, 0);
    const discount = req.body.discount || 0;
    const tax = req.body.tax || 0;
    const totalAmount = subtotal - discount + tax;
    const bill = await Bill.create({
      ...req.body,
      patientName: patient.name,
      patientId: patient.patientId,
      subtotal,
      totalAmount,
      balanceAmount: totalAmount - (req.body.paidAmount || 0),
      createdBy: req.user._id
    });
    res.status(201).json(bill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBill = async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(
      req.params.id, req.body, { new: true }
    );
    if (!bill) return res.status(404).json({ message: 'Bill not found' });
    res.json(bill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteBill = async (req, res) => {
  try {
    await Bill.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bill deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBillingStats = async (req, res) => {
  try {
    const total = await Bill.countDocuments();
    const paid = await Bill.countDocuments({ paymentStatus: 'paid' });
    const unpaid = await Bill.countDocuments({ paymentStatus: 'unpaid' });
    const partial = await Bill.countDocuments({ paymentStatus: 'partial' });
    const revenueData = await Bill.aggregate([
      { $group: { _id: null, totalRevenue: { $sum: '$paidAmount' }, totalPending: { $sum: '$balanceAmount' } } }
    ]);
    res.json({
      total, paid, unpaid, partial,
      totalRevenue: revenueData[0]?.totalRevenue || 0,
      totalPending: revenueData[0]?.totalPending || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllBills, createBill, updateBill, deleteBill, getBillingStats };