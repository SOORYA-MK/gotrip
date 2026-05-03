const { v4: uuidv4 } = require('uuid');
const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const TravelListing = require('../models/TravelListing');
const Payment = require('../models/Payment');

// Generate booking reference
const generateBookingRef = () => {
  const prefix = 'GT';
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  const timestamp = Date.now().toString().slice(-4);
  return `${prefix}${timestamp}${random}`;
};

// @route   POST /api/bookings
// @desc    Create a new booking
// @access  Private
const createBooking = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const { listing_id, passenger_count = 1, passengers, travel_date, notes } = req.body;

      const listing = await TravelListing.findOne({ _id: listing_id, is_active: true }).session(session);
      if (!listing) {
        const err = new Error('Travel option not found.');
        err.statusCode = 404;
        throw err;
      }

      if (listing.available_seats < passenger_count) {
        const err = new Error(`Only ${listing.available_seats} seats available.`);
        err.statusCode = 400;
        throw err;
      }

      const total_amount = Number(listing.price) * Number(passenger_count);
      const booking_ref = generateBookingRef();

      const booking = await Booking.create(
        [
          {
            booking_ref,
            user_id: req.user.id,
            listing_id,
            travel_type: listing.type,
            passenger_count,
            passengers: passengers || [],
            total_amount,
            travel_date: travel_date || null,
            notes: notes || null,
            status: 'pending',
          },
        ],
        { session }
      );

      listing.available_seats = listing.available_seats - Number(passenger_count);
      await listing.save({ session });

      res.status(201).json({
        success: true,
        message: 'Booking created successfully! Please complete payment.',
        data: {
          booking_id: booking[0]._id.toString(),
          booking_ref,
          total_amount,
          listing: {
            title: listing.title,
            type: listing.type,
            source: listing.source,
            destination: listing.destination,
            departure_time: listing.departure_time,
            airline_bus: listing.airline_bus,
          },
        },
      });
    });
  } catch (error) {
    next(error);
  } finally {
    session.endSession();
  }
};

// @route   GET /api/bookings
// @desc    Get current user's bookings
// @access  Private
const getUserBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const filter = { user_id: req.user.id };
    if (status) filter.status = status;

    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const bookings = await Booking.find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('listing_id')
      .lean();

    const bookingIds = bookings.map((b) => b._id);
    const payments = await Payment.find({ booking_id: { $in: bookingIds } }).sort({ created_at: -1 }).lean();
    const paymentByBooking = new Map();
    for (const p of payments) {
      if (!paymentByBooking.has(String(p.booking_id))) paymentByBooking.set(String(p.booking_id), p);
    }

    const data = bookings.map((b) => {
      const t = b.listing_id || {};
      const p = paymentByBooking.get(String(b._id));
      return {
        ...b,
        id: b._id?.toString?.() || b._id,
        listing_id: t?._id?.toString?.() || b.listing_id,
        title: t.title,
        source: t.source,
        destination: t.destination,
        departure_time: t.departure_time,
        arrival_time: t.arrival_time,
        airline_bus: t.airline_bus,
        flight_bus_number: t.flight_bus_number,
        image_url: t.image_url,
        class_type: t.class_type,
        payment_status: p?.status,
        paid_amount: p?.amount,
        paid_at: p?.paid_at,
      };
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/bookings/:id
// @desc    Get single booking details
// @access  Private
const getBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user_id: req.user.id })
      .populate('listing_id')
      .lean();

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const payment = await Payment.findOne({ booking_id: booking._id }).sort({ created_at: -1 }).lean();
    const t = booking.listing_id || {};

    res.json({
      success: true,
      data: {
        ...booking,
        id: booking._id.toString(),
        amenities: t.amenities || [],
        title: t.title,
        source: t.source,
        destination: t.destination,
        departure_time: t.departure_time,
        arrival_time: t.arrival_time,
        airline_bus: t.airline_bus,
        flight_bus_number: t.flight_bus_number,
        image_url: t.image_url,
        class_type: t.class_type,
        payment_status: payment?.status,
        paid_amount: payment?.amount,
        payment_id: payment?.payment_id,
        paid_at: payment?.paid_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/bookings/:id
// @desc    Update booking (modify passenger count etc.)
// @access  Private
const updateBooking = async (req, res, next) => {
  try {
    const { notes } = req.body;

    const booking = await Booking.findOne({ _id: req.params.id, user_id: req.user.id });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Cannot update a cancelled booking.' });
    }

    booking.notes = notes;
    await booking.save();

    res.json({ success: true, message: 'Booking updated successfully.' });
  } catch (error) {
    next(error);
  }
};

// @route   DELETE /api/bookings/:id
// @desc    Cancel booking
// @access  Private
const cancelBooking = async (req, res, next) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findOne({ _id: req.params.id, user_id: req.user.id }).session(session);

      if (!booking) {
        const err = new Error('Booking not found.');
        err.statusCode = 404;
        throw err;
      }

      if (booking.status === 'cancelled') {
        const err = new Error('Booking is already cancelled.');
        err.statusCode = 400;
        throw err;
      }

      if (booking.status === 'completed') {
        const err = new Error('Cannot cancel a completed booking.');
        err.statusCode = 400;
        throw err;
      }

      booking.status = 'cancelled';
      await booking.save({ session });

      await TravelListing.updateOne(
        { _id: booking.listing_id },
        { $inc: { available_seats: Number(booking.passenger_count) } },
        { session }
      );

      await Payment.updateMany(
        { booking_id: booking._id, status: 'success' },
        { $set: { status: 'refunded' } },
        { session }
      );

      res.json({
        success: true,
        message: 'Booking cancelled successfully. Refund will be processed within 5-7 business days.',
      });
    });
  } catch (error) {
    next(error);
  } finally {
    session.endSession();
  }
};

// @route   GET /api/bookings/admin/all (Admin)
// @desc    Get all bookings
// @access  Admin
const getAllBookings = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 20;
    const skip = (pageNum - 1) * limitNum;

    const bookings = await Booking.find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('user_id', 'name email')
      .populate('listing_id', 'title source destination departure_time')
      .lean();

    const data = bookings.map((b) => ({
      ...b,
      id: b._id.toString(),
      user_name: b.user_id?.name,
      user_email: b.user_id?.email,
      title: b.listing_id?.title,
      source: b.listing_id?.source,
      destination: b.listing_id?.destination,
      departure_time: b.listing_id?.departure_time,
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  getBooking,
  updateBooking,
  cancelBooking,
  getAllBookings,
};
