const mongoose = require('mongoose');

const labSchema = new mongoose.Schema({
  testId: { type: String, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  patientName: { type: String, required: true },
  testName: { type: String, required: true },
  testCategory: {
    type: String,
    enum: ['blood', 'urine', 'xray', 'mri', 'ecg', 'ultrasound', 'biopsy', 'other'],
    required: true
  },
  requestedBy: { type: String, required: true },
  priority: {
    type: String,
    enum: ['normal', 'urgent', 'critical'],
    default: 'normal'
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'cancelled'],
    default: 'pending'
  },
  result: { type: String },
  normalRange: { type: String },
  unit: { type: String },
  resultDate: { type: Date },
  price: { type: Number, default: 0 },
  notes: { type: String }
}, { timestamps: true });

labSchema.pre('save', async function() {
  if (!this.testId) {
    const count = await mongoose.model('Lab').countDocuments();
    this.testId = `LAB-${String(count + 1).padStart(4, '0')}`;
  }
});

module.exports = mongoose.model('Lab', labSchema);