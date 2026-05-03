const express = require('express');
const {
  initiatePayment, verifyPayment, getPaymentDetails, getAllPayments,
} = require('../controllers/paymentController');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

router.post('/initiate', initiatePayment);
router.post('/verify', verifyPayment);
router.get('/admin/all', adminOnly, getAllPayments);
router.get('/:booking_id', getPaymentDetails);

module.exports = router;
