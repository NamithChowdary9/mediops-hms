const Lab = require('../models/Lab');
const Patient = require('../models/Patient');

const getAllTests = async (req, res) => {
  try {
    const { search, status, category } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { testId: { $regex: search, $options: 'i' } },
        { patientName: { $regex: search, $options: 'i' } },
        { testName: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) query.status = status;
    if (category) query.testCategory = category;
    const tests = await Lab.find(query).sort({ createdAt: -1 });
    res.json(tests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createTest = async (req, res) => {
  try {
    const patient = await Patient.findById(req.body.patient);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    const test = await Lab.create({ ...req.body, patientName: patient.name });
    res.status(201).json(test);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateTest = async (req, res) => {
  try {
    if (req.body.status === 'completed') req.body.resultDate = new Date();
    const test = await Lab.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!test) return res.status(404).json({ message: 'Test not found' });
    res.json(test);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTest = async (req, res) => {
  try {
    await Lab.findByIdAndDelete(req.params.id);
    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLabStats = async (req, res) => {
  try {
    const total = await Lab.countDocuments();
    const pending = await Lab.countDocuments({ status: 'pending' });
    const processing = await Lab.countDocuments({ status: 'processing' });
    const completed = await Lab.countDocuments({ status: 'completed' });
    const urgent = await Lab.countDocuments({ priority: 'urgent' });
    res.json({ total, pending, processing, completed, urgent });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllTests, createTest, updateTest, deleteTest, getLabStats };