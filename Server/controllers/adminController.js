const User = require('../models/User');
const Food = require('../models/Food');
const Order = require('../models/Order');
const Reservation = require('../models/Reservation');
const { asyncHandler, httpError } = require('../middleware/error');
const { TIMEZONE } = require('../config/constants');

// GET /api/admin/stats – every number comes from MongoDB
exports.stats = asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - 6 * 86400000);
  since.setHours(0, 0, 0, 0);

  const [customers, foods, reservations, orders, revenueAgg, recentOrders, recentReservations, salesAgg, resAgg] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Food.countDocuments(),
    Reservation.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $match: { status: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.find().populate('user', 'name').sort({ createdAt: -1 }).limit(5),
    Reservation.find().populate('user', 'name').populate('table').sort({ createdAt: -1 }).limit(5),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' }, createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TIMEZONE } }, total: { $sum: '$total' }, count: { $sum: 1 } } },
    ]),
    Reservation.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  // Build the last 7 days (fill empty days with 0)
  const salesMap = Object.fromEntries(salesAgg.map((s) => [s._id, s]));
  const sales = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    const key = d.toLocaleDateString('en-CA', { timeZone: TIMEZONE });
    return { date: key, label: d.toLocaleDateString('en-IN', { timeZone: TIMEZONE, weekday: 'short' }), total: salesMap[key]?.total || 0, count: salesMap[key]?.count || 0 };
  });

  const reservationStats = Object.fromEntries(['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'].map((s) => [s, 0]));
  resAgg.forEach((r) => { reservationStats[r._id] = r.count; });

  res.json({
    totals: { customers, foods, reservations, orders, revenue: revenueAgg[0]?.total || 0 },
    recentOrders, recentReservations, sales, reservationStats,
  });
});

// GET /api/admin/customers?search=
exports.customers = asyncHandler(async (req, res) => {
  const filter = { role: 'user' };
  if (req.query.search) {
    const rx = { $regex: req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }
  res.json(await User.find(filter).sort({ createdAt: -1 }));
});

// GET /api/admin/customers/:id  → profile + history
exports.customerDetails = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'user' });
  if (!customer) throw httpError(404, 'Customer not found');
  const [orders, reservations] = await Promise.all([
    Order.find({ user: customer._id }).sort({ createdAt: -1 }),
    Reservation.find({ user: customer._id }).populate('table').sort({ date: -1 }),
  ]);
  res.json({ customer, orders, reservations });
});

// PUT /api/admin/customers/:id/toggle  → activate / deactivate
exports.toggleCustomer = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'user' });
  if (!customer) throw httpError(404, 'Customer not found');
  customer.isActive = !customer.isActive;
  await customer.save();
  res.json(customer);
});
