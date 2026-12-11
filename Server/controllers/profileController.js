const User = require('../models/User');
const { asyncHandler, httpError } = require('../middleware/error');
const { publicUser } = require('./authController');

exports.getMe = asyncHandler(async (req, res) => res.json(publicUser(req.user)));

// PUT /api/profile/me  – users can only ever edit themselves (id comes from the token)
exports.updateMe = asyncHandler(async (req, res) => {
  const { name, phone, email } = req.body;
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  if (email !== undefined && email.toLowerCase() !== req.user.email) {
    if (await User.findOne({ email: email.toLowerCase() })) throw httpError(400, 'That email is already in use');
    req.user.email = email;
  }
  await req.user.save();
  res.json(publicUser(req.user));
});

// PUT /api/profile/change-password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  if (!currentPassword || !newPassword) throw httpError(400, 'Fill in all password fields');
  if (newPassword.length < 6) throw httpError(400, 'New password must be at least 6 characters');
  if (newPassword !== confirmPassword) throw httpError(400, 'New passwords do not match');

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) throw httpError(400, 'Current password is incorrect');
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated' });
});
