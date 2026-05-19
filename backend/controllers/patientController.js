const Patient = require('../models/Patient');

const getAllPatients = async (req, res) => {
  try {
    const { search, status, bloodGroup } = req.query;
    let query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { patientId: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }
    if (status) query.admissionStatus = status;
    if (bloodGroup) query.bloodGroup = bloodGroup;
    const patients = await Patient.find(query)
      .populate('assignedDoctor', 'name')
      .sort({ createdAt: -1 });
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('assignedDoctor', 'name email');
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createPatient = async (req, res) => {
  try {
    console.log('Creating patient with data:', req.body);
    
    // Validate required fields
    const requiredFields = ['name', 'age', 'gender', 'phone'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({ 
        message: `Missing required fields: ${missingFields.join(', ')}` 
      });
    }

    // Ensure age is a number
    if (req.body.age && typeof req.body.age === 'string') {
      req.body.age = parseInt(req.body.age);
    }

    // Convert comma-separated strings to arrays if they come as strings
    if (req.body.allergies && typeof req.body.allergies === 'string') {
      req.body.allergies = req.body.allergies.split(',').map(item => item.trim());
    }
    if (req.body.currentMedications && typeof req.body.currentMedications === 'string') {
      req.body.currentMedications = req.body.currentMedications.split(',').map(item => item.trim());
    }

    const patient = await Patient.create(req.body);
    console.log('Patient created successfully:', patient._id);
    res.status(201).json(patient);
  } catch (error) {
    console.error('Error creating patient:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        message: `Patient with this ${field} already exists` 
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: errors.join(', ') 
      });
    }
    
    res.status(500).json({ message: error.message });
  }
};

const updatePatient = async (req, res) => {
  try {
    // Convert age to number if present
    if (req.body.age && typeof req.body.age === 'string') {
      req.body.age = parseInt(req.body.age);
    }

    // Convert comma-separated strings to arrays if they come as strings
    if (req.body.allergies && typeof req.body.allergies === 'string') {
      req.body.allergies = req.body.allergies.split(',').map(item => item.trim());
    }
    if (req.body.currentMedications && typeof req.body.currentMedications === 'string') {
      req.body.currentMedications = req.body.currentMedications.split(',').map(item => item.trim());
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    );
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (error) {
    console.error('Error updating patient:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({ 
        message: `Patient with this ${field} already exists` 
      });
    }
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: errors.join(', ') 
      });
    }
    
    res.status(500).json({ message: error.message });
  }
};

const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPatientStats = async (req, res) => {
  try {
    const total = await Patient.countDocuments();
    const inpatient = await Patient.countDocuments({ admissionStatus: 'inpatient' });
    const outpatient = await Patient.countDocuments({ admissionStatus: 'outpatient' });
    const emergency = await Patient.countDocuments({ admissionStatus: 'emergency' });
    const discharged = await Patient.countDocuments({ admissionStatus: 'discharged' });
    res.json({ total, inpatient, outpatient, emergency, discharged });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientStats
};