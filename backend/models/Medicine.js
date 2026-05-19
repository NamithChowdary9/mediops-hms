const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: { type: String, required: true },
  batchNumber: { type: String, required: true },
  manufacturer: { type: String, required: true },
  quantity: { type: Number, required: true, default: 0 },
  unit: { type: String, default: 'tablets' },
  purchasePrice: { type: Number, required: true },
  sellingPrice: { type: Number, required: true },
  expiryDate: { type: Date, required: true },
  manufactureDate: { type: Date },
  supplier: { type: String, required: true },
  location: { type: String, default: 'Main Store' },
  minStockLevel: { type: Number, default: 50 },
  description: { type: String },
  status: {
    type: String,
    enum: ['active', 'expired', 'low_stock', 'out_of_stock'],
    default: 'active'
  }
}, { timestamps: true });

medicineSchema.pre('save', function() {
  const today = new Date();
  if (this.expiryDate < today) {
    this.status = 'expired';
  } else if (this.quantity === 0) {
    this.status = 'out_of_stock';
  } else if (this.quantity <= this.minStockLevel) {
    this.status = 'low_stock';
  } else {
    this.status = 'active';
  }
});

module.exports = mongoose.model('Medicine', medicineSchema);