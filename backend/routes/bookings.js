const express = require('express');
const {
  createBooking, getUserBookings, getBooking,
  updateBooking, cancelBooking, getAllBookings,
} = require('../controllers/bookingController');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate); // All booking routes require auth

router.post('/', createBooking);
router.get('/', getUserBookings);
router.get('/admin/all', adminOnly, getAllBookings);
router.get('/:id', getBooking);
router.put('/:id', updateBooking);
router.delete('/:id', cancelBooking);

module.exports = router;
