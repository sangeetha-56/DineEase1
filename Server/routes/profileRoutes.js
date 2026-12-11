const router = require('express').Router();
const c = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/me', c.getMe);
router.put('/me', c.updateMe);
router.put('/change-password', c.changePassword);
module.exports = router;
