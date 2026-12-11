const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const { asyncHandler, httpError } = require('../middleware/error');
const { TIME_SLOTS, RESERVATION_MINUTES, todayStr, nowMinutes } = require('../config/constants');

const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const ACTIVE = ['Pending', 'Confirmed']; // statuses that block a table

// Returns IDs of tables that already have an overlapping active booking
const busyTableIds = (date, startMin, endMin) =>
  Reservation.find({ date, status: { $in: ACTIVE }, startMin: { $lt: endMin }, endMin: { $gt: startMin } }).distinct('table');

// Validates date/time/guests and returns the computed minutes
const validateSlot = ({ date, time, guests }) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw httpError(400, 'Please choose a valid date');
  if (!TIME_SLOTS.includes(time)) throw httpError(400, 'Please choose a valid time slot');
  const g = Number(guests);
  if (!Number.isInteger(g) || g < 1 || g > 20) throw httpError(400, 'Guests must be between 1 and 20');
  const today = todayStr();
  if (date < today) throw httpError(400, 'Date cannot be in the past');
  if (date === today && toMin(time) <= nowMinutes()) throw httpError(400, 'That time slot has already passed');
  const startMin = toMin(time);
  return { startMin, endMin: startMin + RESERVATION_MINUTES, guests: g };
};

// GET /api/reservations/availability?date=&time=&guests=
exports.availability = asyncHandler(async (req, res) => {
  const { startMin, endMin, guests } = validateSlot(req.query);
  const busy = await busyTableIds(req.query.date, startMin, endMin);
  const tables = await Table.find({ isActive: true, capacity: { $gte: guests }, _id: { $nin: busy } }).sort({ capacity: 1, number: 1 });
  res.json({ timeSlots: TIME_SLOTS, tables });
});

// POST /api/reservations
exports.createReservation = asyncHandler(async (req, res) => {
  const { date, time, tableId, specialRequests } = req.body;
  const { startMin, endMin, guests } = validateSlot(req.body);

  const busy = await busyTableIds(date, startMin, endMin);
  let table;
  if (tableId) {
    table = await Table.findOne({ _id: tableId, isActive: true });
    if (!table) throw httpError(404, 'Table not found');
    if (table.capacity < guests) throw httpError(400, `Table ${table.number} seats only ${table.capacity} guests`);
    if (busy.some((id) => id.equals(table._id))) throw httpError(409, 'Sorry, this table was just booked. Please pick another.');
  } else {
    table = await Table.findOne({ isActive: true, capacity: { $gte: guests }, _id: { $nin: busy } }).sort({ capacity: 1 });
    if (!table) throw httpError(409, 'No tables available for that time');
  }

  const reservation = await Reservation.create({
    user: req.user._id, table: table._id, date, time, startMin, endMin, guests,
    specialRequests: (specialRequests || '').slice(0, 300),
  });
  res.status(201).json(await reservation.populate('table'));
});

// GET /api/reservations/my
exports.myReservations = asyncHandler(async (req, res) => {
  res.json(await Reservation.find({ user: req.user._id }).populate('table').sort({ date: -1, startMin: -1 }));
});

// GET /api/reservations (admin)
exports.allReservations = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  res.json(await Reservation.find(filter).populate('user', 'name email phone').populate('table').sort({ date: -1, startMin: -1 }));
});

// PUT /api/reservations/:id/status (admin)
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!Reservation.schema.path('status').enumValues.includes(status)) throw httpError(400, 'Invalid status');
  const r = await Reservation.findById(req.params.id);
  if (!r) throw httpError(404, 'Reservation not found');

  // Re-opening a cancelled/rejected booking? make sure the table is still free.
  if (ACTIVE.includes(status) && !ACTIVE.includes(r.status)) {
    const busy = await busyTableIds(r.date, r.startMin, r.endMin);
    if (busy.some((id) => id.equals(r.table))) throw httpError(409, 'Table is already booked for this time');
  }
  r.status = status;
  await r.save();
  res.json(await r.populate([{ path: 'user', select: 'name email phone' }, { path: 'table' }]));
});

// DELETE /api/reservations/:id  → cancels (owner or admin)
exports.cancelReservation = asyncHandler(async (req, res) => {
  const r = await Reservation.findById(req.params.id);
  if (!r) throw httpError(404, 'Reservation not found');
  const isOwner = r.user.equals(req.user._id);
  if (!isOwner && req.user.role !== 'admin') throw httpError(403, 'You can only cancel your own reservations');
  if (!ACTIVE.includes(r.status)) throw httpError(400, `A ${r.status.toLowerCase()} reservation cannot be cancelled`);
  r.status = 'Cancelled';
  await r.save();
  res.json({ message: 'Reservation cancelled', reservation: r });
});
