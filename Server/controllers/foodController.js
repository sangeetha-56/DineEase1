const Food = require('../models/Food');
const { asyncHandler, httpError } = require('../middleware/error');

const toBool = (v) => v === true || v === 'true';

// Builds the food document fields from the request (works with JSON and multipart forms)
const buildFoodData = (req, partial = false) => {
  const b = req.body;
  const data = {};
  ['name', 'description', 'category'].forEach((k) => { if (b[k] !== undefined) data[k] = b[k]; });
  if (b.price !== undefined) data.price = Number(b.price);
  if (b.stock !== undefined && b.stock !== '') data.stock = Number(b.stock);
  if (b.isAvailable !== undefined) data.isAvailable = toBool(b.isAvailable);
  if (b.isFeatured !== undefined) data.isFeatured = toBool(b.isFeatured);
  if (req.file) data.image = `/uploads/${req.file.filename}`;
  else if (b.imageUrl !== undefined) data.image = b.imageUrl.trim();
  if (!partial && Number.isNaN(data.price)) throw httpError(400, 'Price must be a number');
  return data;
};

// GET /api/foods?category=&search=&featured=true
exports.getFoods = asyncHandler(async (req, res) => {
  const { category, search, featured } = req.query;
  const filter = {};
  if (category && category !== 'All') filter.category = category;
  if (featured === 'true') filter.isFeatured = true;
  if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  res.json(await Food.find(filter).sort({ createdAt: -1 }));
});

exports.getFood = asyncHandler(async (req, res) => {
  const food = await Food.findById(req.params.id);
  if (!food) throw httpError(404, 'Food item not found');
  res.json(food);
});

exports.createFood = asyncHandler(async (req, res) => {
  res.status(201).json(await Food.create(buildFoodData(req)));
});

exports.updateFood = asyncHandler(async (req, res) => {
  const food = await Food.findByIdAndUpdate(req.params.id, buildFoodData(req, true), { new: true, runValidators: true });
  if (!food) throw httpError(404, 'Food item not found');
  res.json(food);
});

exports.deleteFood = asyncHandler(async (req, res) => {
  const food = await Food.findByIdAndDelete(req.params.id);
  if (!food) throw httpError(404, 'Food item not found');
  res.json({ message: 'Food item deleted' });
});
