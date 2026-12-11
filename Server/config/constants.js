module.exports = {
  TAX_RATE: 0.05,                 // 5% GST – change here if needed
  RESERVATION_MINUTES: 90,        // each booking blocks a table for 90 minutes
  TIME_SLOTS: ['12:00', '13:30', '15:00', '17:00', '18:30', '20:00', '21:30'],
  CATEGORIES: ['Starters', 'Main Course', 'Desserts', 'Beverages'],
};

// Timezone helpers so "today" and "now" match the restaurant's local time
module.exports.TIMEZONE = process.env.TIMEZONE || 'Asia/Kolkata';
module.exports.todayStr = () =>
  new Date().toLocaleDateString('en-CA', { timeZone: module.exports.TIMEZONE });
module.exports.nowMinutes = () => {
  const t = new Date().toLocaleTimeString('en-GB', { timeZone: module.exports.TIMEZONE, hour: '2-digit', minute: '2-digit' });
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
