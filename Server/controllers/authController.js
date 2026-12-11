const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { asyncHandler, httpError } = require('../middleware/error');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, phone: u.phone, role: u.role, isActive: u.isActive, createdAt: u.createdAt });
exports.publicUser = publicUser;

// POST /api/auth/register  (always creates a "user" – role in body is ignored)
exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, confirmPassword } = req.body;
  if (!name || !email || !phone || !password) throw httpError(400, 'All fields are required');
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters');
  if (password !== confirmPassword) throw httpError(400, 'Passwords do not match');

  const user = await User.create({ name, email, phone, password, role: 'user' });
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw httpError(400, 'Email and password are required');

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw httpError(401, 'Invalid email or password');
  if (!user.isActive) throw httpError(403, 'Your account has been deactivated');

  res.json({ token: signToken(user._id), user: publicUser(user) });
});
