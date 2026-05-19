const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  billNumber: { type: String, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
  patientName: { type: String, required: true },
  patientId: { type: String },
  billDate: { type: Date, default: Date.now },
  dueDate: { type: Date },
  items: [{
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['consultation', 'medicine', 'lab', 'procedure', 'room', 'other'],
      default: 'other'
    },
    quantity: { type: Number, default: 1 },
    unitPrice: { type: Number, required: true },
    total: { type: Number, required: true }
  }],
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  paidAmount: { type: Number, default: 0 },
  balanceAmount: { type: Number, default: 0 },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'insurance', 'pending'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['paid', 'partial', 'unpaid', 'cancelled'],
    default: 'unpaid'
  },
  insuranceProvider: { type: String },
  insuranceClaim: { type: Number, default: 0 },
  notes: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

billSchema.pre('save', async function() {
  if (!this.billNumber) {
    const count = await mongoose.model('Bill').countDocuments();
    this.billNumber = `BILL-${String(count + 1).padStart(5, '0')}`;
  }
  this.balanceAmount = this.totalAmount - this.paidAmount;
  if (this.paidAmount >= this.totalAmount) {
    this.paymentStatus = 'paid';
  } else if (this.paidAmount > 0) {
    this.paymentStatus = 'partial';
  }
});

module.exports = mongoose.model('Bill', billSchema);