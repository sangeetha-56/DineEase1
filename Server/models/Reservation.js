const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
    date: { type: String, required: true },          // YYYY-MM-DD
    time: { type: String, required: true },          // HH:MM
    startMin: { type: Number, required: true },      // minutes from midnight
    endMin: { type: Number, required: true },
    guests: { type: Number, required: true, min: 1, max: 20 },
    specialRequests: { type: String, default: '', maxlength: 300 },
    status: { type: String, enum: ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'], default: 'Pending' },
  },
  { timestamps: true }
);

reservationSchema.index({ table: 1, date: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
