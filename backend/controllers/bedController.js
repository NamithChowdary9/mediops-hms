const Bed = require('../models/Bed');
const Patient = require('../models/Patient');

const getAllBeds = async (req, res) => {
  try {
    const { ward, status } = req.query;
    let query = {};
    if (ward) query.ward = ward;
    if (status) query.status = status;
    const beds = await Bed.find(query).sort({ bedNumber: 1 });
    res.json(beds);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBed = async (req, res) => {
  try {
    const bed = await Bed.create(req.body);
    res.status(201).json(bed);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBed = async (req, res) => {
  try {
    if (req.body.patient) {
      const patient = await Patient.findById(req.body.patient);
      if (patient) req.body.patientName = patient.name;
    }
    if (req.body.status === 'available') {
      req.body.patient = null;
      req.body.patientName = null;
      req.body.admittedDate = null;
    }
    const bed = await Bed.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!bed) return res.status(404).json({ message: 'Bed not found' });
    res.json(bed);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteBed = async (req, res) => {
  try {
    await Bed.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bed deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBedStats = async (req, res) => {
  try {
    const total = await Bed.countDocuments();
    const available = await Bed.countDocuments({ status: 'available' });
    const occupied = await Bed.countDocuments({ status: 'occupied' });
    const maintenance = await Bed.countDocuments({ status: 'maintenance' });
    const icu = await Bed.countDocuments({ ward: 'icu' });
    res.json({ total, available, occupied, maintenance, icu });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllBeds, createBed, updateBed, deleteBed, getBedStats };