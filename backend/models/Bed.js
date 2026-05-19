const mongoose = require('mongoose');

const bedSchema = new mongoose.Schema({
  bedNumber: { type: String, required: true, unique: true },
  ward: {
    type: String,
    enum: ['general', 'icu', 'emergency', 'maternity', 'pediatric', 'private', 'semi_private'],
    required: true
  },
  floor: { type: String, required: true },
  type: {
    type: String,
    enum: ['standard', 'electric', 'icu', 'neonatal'],
    default: 'standard'
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance', 'reserved'],
    default: 'available'
  },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient' },
  patientName: { type: String },
  admittedDate: { type: Date },
  expectedDischarge: { type: Date },
  pricePerDay: { type: Number, default: 0 },
  notes: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Bed', bedSchema);