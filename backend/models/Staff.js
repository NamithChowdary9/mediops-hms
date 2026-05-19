const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  staffId: { type: String, unique: true },
  name: { type: String, required: true, trim: true },
  role: {
    type: String,
    enum: ['doctor', 'nurse', 'pharmacist', 'lab', 'admin', 'receptionist', 'other'],
    required: true
  },
  specialization: { type: String },
  department: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  address: { type: String },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true
  },
  dateOfBirth: { type: Date },
  joiningDate: { type: Date, default: Date.now },
  salary: { type: Number },
  shift: {
    type: String,
    enum: ['morning', 'afternoon', 'night', 'rotating'],
    default: 'morning'
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'on_leave'],
    default: 'active'
  },
  qualifications: [String],
  experience: { type: Number, default: 0 },
  emergencyContact: {
    name: String,
    phone: String,
    relation: String
  },
  notes: { type: String }
}, { timestamps: true });

staffSchema.pre('save', async function() {
  if (!this.staffId) {
    const count = await mongoose.model('Staff').countDocuments();
    this.staffId = `STF-${String(count + 1).padStart(4, '0')}`;
  }
});

module.exports = mongoose.model('Staff', staffSchema);