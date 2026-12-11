const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [
      {
        food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true },
        name: String,
        price: Number,
        quantity: { type: Number, min: 1, required: true },
      },
    ],
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true },
    total: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['Cash at Restaurant', 'Demo Online Payment'], required: true },
    paymentStatus: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
    status: { type: String, enum: ['Placed', 'Confirmed', 'Preparing', 'Ready', 'Delivered', 'Cancelled'], default: 'Placed' },
    notes: { type: String, default: '', maxlength: 300 },
    rating: { type: Number, min: 1, max: 5, default: null },
    feedback: { type: String, default: '', maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);