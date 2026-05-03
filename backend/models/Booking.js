const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    booking_ref: { type: String, required: true, unique: true, index: true },

    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    listing_id: { type: mongoose.Schema.Types.ObjectId, ref: 'TravelListing', required: true, index: true },
    travel_type: { type: String, enum: ['flight', 'bus', 'package'], required: true, index: true },

    passenger_count: { type: Number, required: true, default: 1 },
    passengers: { type: Array, default: [] },

    total_amount: { type: Number, required: true },
    travel_date: { type: String, default: null },
    notes: { type: String, default: null },

    status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending', index: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Booking', bookingSchema);
