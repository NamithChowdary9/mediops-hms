const mongoose = require('mongoose');

const stockReturnSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Medicine',
    required: true
  },
  medicineName: { type: String, required: true },
  batchNumber: { type: String, required: true },
  quantity: { type: Number, required: true },
  reason: {
    type: String,
    enum: ['expired', 'damaged', 'overstock', 'quality_issue', 'wrong_delivery'],
    required: true
  },
  supplier: { type: String, required: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'completed'],
    default: 'pending'
  },
  refundAmount: { type: Number, default: 0 },
  notes: { type: String },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('StockReturn', stockReturnSchema);