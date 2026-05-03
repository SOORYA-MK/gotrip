const Razorpay = require('razorpay');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const TravelListing = require('../models/TravelListing');

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @route   POST /api/payments/initiate
// @desc    Create Razorpay order
// @access  Private
const initiatePayment = async (req, res, next) => {
  try {
    const { booking_id } = req.body;

    const booking = await Booking.findOne({ _id: booking_id, user_id: req.user.id, status: 'pending' }).lean();

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found or already processed.',
      });
    }

    const listing = await TravelListing.findById(booking.listing_id).lean();

    const amountInPaise = Math.round(Number(booking.total_amount) * 100);

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `receipt_${booking.booking_ref}`,
      notes: {
        booking_id: booking_id.toString(),
        booking_ref: booking.booking_ref,
        user_id: req.user.id.toString(),
      },
    });

    await Payment.findOneAndUpdate(
      { booking_id: booking._id, status: 'pending' },
      {
        $set: {
          order_id: order.id,
          amount: Number(booking.total_amount),
          currency: 'INR',
          status: 'pending',
          gateway: 'razorpay',
        },
      },
      { upsert: true, new: true }
    );

    res.json({
      success: true,
      data: {
        order_id: order.id,
        amount: amountInPaise,
        currency: 'INR',
        key: process.env.RAZORPAY_KEY_ID,
        booking_ref: booking.booking_ref,
        description: `${listing?.title || 'Booking'} – ${listing?.source || ''} to ${listing?.destination || ''}`,
        prefill: {
          name: req.user.name,
          email: req.user.email,
        },
      },
    });
  } catch (error) {
    console.error('Razorpay initiate error:', error);
    next(error);
  }
};

// @route   POST /api/payments/verify
// @desc    Verify Razorpay signature and confirm booking
// @access  Private
const verifyPayment = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const {
        booking_id,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        use_mock,
      } = req.body;

      const booking = await Booking.findOne({ _id: booking_id, user_id: req.user.id }).session(session);

      if (!booking) {
        const err = new Error('Booking not found.');
        err.statusCode = 404;
        throw err;
      }

      const paymentRecord = await Payment.findOne({ booking_id: booking._id }).sort({ created_at: -1 }).session(session);

      if (!paymentRecord) {
        const err = new Error('Payment record not found.');
        err.statusCode = 404;
        throw err;
      }

      let isValid = false;
      let finalPaymentId = razorpay_payment_id;

      if (use_mock) {
        isValid = Math.random() > 0.05;
        finalPaymentId = isValid
          ? `pay_mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
          : null;
      } else {
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
          .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
          .update(body)
          .digest('hex');
        isValid = expectedSignature === razorpay_signature;
      }

      if (isValid) {
        paymentRecord.payment_id = finalPaymentId;
        paymentRecord.status = 'success';
        paymentRecord.method = 'razorpay';
        paymentRecord.paid_at = new Date();
        paymentRecord.gateway_response = {
          razorpay_order_id,
          razorpay_payment_id,
          razorpay_signature,
          use_mock: !!use_mock,
        };
        await paymentRecord.save({ session });

        booking.status = 'confirmed';
        await booking.save({ session });

        const confirmed = await Booking.findById(booking._id)
          .populate('listing_id')
          .session(session)
          .lean();

        res.json({
          success: true,
          message: '🎉 Payment successful! Your booking is confirmed.',
          data: {
            payment_id: finalPaymentId,
            booking_ref: confirmed.booking_ref,
            amount: booking.total_amount,
            status: 'confirmed',
            booking: {
              ...confirmed,
              id: confirmed._id.toString(),
              listing_id: confirmed.listing_id?._id?.toString?.() || confirmed.listing_id,
            },
          },
        });
      } else {
        paymentRecord.status = 'failed';
        paymentRecord.gateway_response = { error: 'Signature mismatch or payment declined' };
        await paymentRecord.save({ session });

        res.status(400).json({
          success: false,
          message: 'Payment verification failed. Please try again.',
        });
      }
    });
  } catch (error) {
    console.error('Payment verify error:', error);
    next(error);
  } finally {
    session.endSession();
  }
};

// @route   GET /api/payments/:booking_id
const getPaymentDetails = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.booking_id, user_id: req.user.id }).lean();
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const payment = await Payment.findOne({ booking_id: booking._id }).sort({ created_at: -1 }).lean();
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found.' });
    }

    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/payments/admin/all
const getAllPayments = async (req, res, next) => {
  try {
    const rows = await Payment.find({}).sort({ created_at: -1 }).limit(100).lean();
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

module.exports = { initiatePayment, verifyPayment, getPaymentDetails, getAllPayments };
