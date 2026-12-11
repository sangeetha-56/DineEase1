const router = require('express').Router();
const c = require('../controllers/reservationController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.get('/availability', c.availability);
router.get('/my', c.myReservations);
router.post('/', c.createReservation);
router.get('/', adminOnly, c.allReservations);
router.put('/:id/status', adminOnly, c.updateStatus);
router.delete('/:id', c.cancelReservation);
module.exports = router;
