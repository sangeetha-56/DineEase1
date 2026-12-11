const router = require('express').Router();
const c = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);
router.get('/stats', c.stats);
router.get('/customers', c.customers);
router.get('/customers/:id', c.customerDetails);
router.put('/customers/:id/toggle', c.toggleCustomer);
module.exports = router;
