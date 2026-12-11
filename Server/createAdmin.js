// Run once:  npm run create-admin
// Reads ADMIN_* values from .env. This is the ONLY way to create an admin.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

(async () => {
  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD, MONGO_URI } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) { console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env'); process.exit(1); }
  await mongoose.connect(MONGO_URI);
  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (existing) {
    existing.role = 'admin';
    await existing.save();
    console.log(`Existing user ${ADMIN_EMAIL} promoted to admin`);
  } else {
    await User.create({ name: ADMIN_NAME || 'Admin', email: ADMIN_EMAIL, phone: ADMIN_PHONE || '0000000000', password: ADMIN_PASSWORD, role: 'admin' });
    console.log(`Admin created: ${ADMIN_EMAIL}`);
  }
  await mongoose.disconnect();
})();
