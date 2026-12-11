const router = require('express').Router();
const c = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.post('/', c.createOrder);
router.get('/my', c.myOrders);
router.get('/', adminOnly, c.allOrders);
router.put('/:id/status', adminOnly, c.updateStatus);
router.put('/:id/cancel', c.cancelOrder);
router.put('/:id/feedback', c.submitFeedback);
module.exports = router;