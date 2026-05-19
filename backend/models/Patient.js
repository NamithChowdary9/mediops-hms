const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  patientId: {
    type: String,
    unique: true
  },
  name: { type: String, required: true, trim: true },
  age: { type: Number, required: true },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  phone: { type: String, required: true },
  email: { type: String },
  address: { type: String },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  emergencyContact: {
    name: String,
    phone: String,
    relation: String
  },
  medicalHistory: [{
    condition: String,
    diagnosedDate: Date,
    notes: String
  }],
  allergies: [String],
  currentMedications: [String],
  admissionStatus: {
    type: String,
    enum: ['outpatient', 'inpatient', 'emergency', 'discharged'],
    default: 'outpatient'
  },
  assignedDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  bedNumber: { type: String },
  insuranceProvider: { type: String },
  insuranceNumber: { type: String },
  notes: { type: String }
}, { timestamps: true });

patientSchema.pre('save', async function() {
  if (!this.patientId) {
    const count = await mongoose.model('Patient').countDocuments();
    this.patientId = `MO-${String(count + 1).padStart(4, '0')}`;
  }
});

module.exports = mongoose.model('Patient', patientSchema);