const router = require('express').Router();
const c = require('../controllers/foodController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', c.getFoods);
router.get('/:id', c.getFood);
router.post('/', protect, adminOnly, upload.single('image'), c.createFood);
router.put('/:id', protect, adminOnly, upload.single('image'), c.updateFood);
router.delete('/:id', protect, adminOnly, c.deleteFood);
module.exports = router;
