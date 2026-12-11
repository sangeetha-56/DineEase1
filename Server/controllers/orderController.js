const Order = require('../models/Order');
const Food = require('../models/Food');
const { asyncHandler, httpError } = require('../middleware/error');
const { TAX_RATE } = require('../config/constants');

const round = (n) => Math.round(n * 100) / 100;

// Put stock back (used when an order fails halfway or gets cancelled)
const restoreStock = (items) =>
  Promise.all(items.map((i) => Food.updateOne({ _id: i.food }, { $inc: { stock: i.quantity } })));

// POST /api/orders   body: { items: [{ foodId, quantity }], paymentMethod, notes }
exports.createOrder = asyncHandler(async (req, res) => {
  const { items, paymentMethod, notes } = req.body;
  if (!Array.isArray(items) || items.length === 0) throw httpError(400, 'Your cart is empty');
  if (!Order.schema.path('paymentMethod').enumValues.includes(paymentMethod)) throw httpError(400, 'Choose a valid payment method');

  const reserved = [];   // items we have already taken from stock
  const lines = [];
  try {
    for (const item of items) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > 20) throw httpError(400, 'Quantity must be between 1 and 20');
      // Atomic check + decrement: only succeeds if the item is available with enough stock
      const food = await Food.findOneAndUpdate(
        { _id: item.foodId, isAvailable: true, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!food) {
        const existing = await Food.findById(item.foodId);
        throw httpError(400, existing ? `"${existing.name}" is unavailable or has insufficient stock` : 'An item in your cart no longer exists');
      }
      reserved.push({ food: food._id, quantity: qty });
      lines.push({ food: food._id, name: food.name, price: food.price, quantity: qty });
    }
  } catch (err) {
    await restoreStock(reserved);
    throw err;
  }

  const subtotal = round(lines.reduce((s, l) => s + l.price * l.quantity, 0));
  const tax = round(subtotal * TAX_RATE);
  const order = await Order.create({
    user: req.user._id, items: lines, subtotal, tax, total: round(subtotal + tax),
    paymentMethod, paymentStatus: paymentMethod === 'Demo Online Payment' ? 'Paid' : 'Pending',
    notes: (notes || '').slice(0, 300),
  });
  res.status(201).json(order);
});

// GET /api/orders/my
exports.myOrders = asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }));
});

// GET /api/orders?status=  (admin)
exports.allOrders = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json(await Order.find(filter).populate('user', 'name email phone').sort({ createdAt: -1 }));
});

// PUT /api/orders/:id/status (admin)
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!Order.schema.path('status').enumValues.includes(status)) throw httpError(400, 'Invalid status');
  const order = await Order.findById(req.params.id);
  if (!order) throw httpError(404, 'Order not found');
  if (order.status === 'Cancelled') throw httpError(400, 'Cancelled orders cannot be changed');

  if (status === 'Cancelled') await restoreStock(order.items);
  if (status === 'Delivered') order.paymentStatus = 'Paid';
  order.status = status;
  await order.save();
  res.json(await order.populate('user', 'name email phone'));
});

// PUT /api/orders/:id/cancel (customer – only while still "Placed")
exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || !order.user.equals(req.user._id)) throw httpError(404, 'Order not found');
  if (order.status !== 'Placed') throw httpError(400, 'Only newly placed orders can be cancelled');
  await restoreStock(order.items);
  order.status = 'Cancelled';
  await order.save();
  res.json(order);
});

// PUT /api/orders/:id/feedback (customer – after order is Delivered)
exports.submitFeedback = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order || !order.user.equals(req.user._id)) throw httpError(404, 'Order not found');
  if (order.status !== 'Delivered') throw httpError(400, 'Feedback can only be submitted after the order is delivered');

  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw httpError(400, 'Please select a rating between 1 and 5');

  order.rating = rating;
  order.feedback = (req.body.feedback || '').trim().slice(0, 500);
  await order.save();
  res.json(order);
});