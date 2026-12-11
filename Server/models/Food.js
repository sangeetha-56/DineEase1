const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Food name is required'], trim: true, maxlength: 80 },
    description: { type: String, required: [true, 'Description is required'], trim: true, maxlength: 400 },
    price: { type: Number, required: [true, 'Price is required'], min: [1, 'Price must be at least 1'] },
    category: { type: String, required: true, enum: ['Starters', 'Main Course', 'Desserts', 'Beverages'] },
    image: { type: String, default: '' },
    isAvailable: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    stock: { type: Number, default: 100, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Food', foodSchema);
