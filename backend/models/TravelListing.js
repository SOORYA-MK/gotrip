const mongoose = require('mongoose');

const travelListingSchema = new mongoose.Schema(
  {
    seed_key: { type: String, default: null, index: true },

    type: { type: String, enum: ['flight', 'bus', 'package'], required: true, index: true },
    title: { type: String, required: true },
    source: { type: String, required: true, index: true },
    destination: { type: String, required: true, index: true },

    departure_time: { type: Date, required: true, index: true },
    arrival_time: { type: Date, required: true },

    price: { type: Number, required: true, index: true },
    available_seats: { type: Number, required: true },
    total_seats: { type: Number, required: true },

    airline_bus: { type: String, default: null },
    flight_bus_number: { type: String, default: null },

    class_type: { type: String, default: 'economy' },
    amenities: { type: [String], default: [] },
    image_url: { type: String, default: null },

    rating: { type: Number, default: 4.0, index: true },
    is_active: { type: Boolean, default: true, index: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

travelListingSchema.index(
  { is_active: 1, type: 1, source: 1, destination: 1, departure_time: 1 },
  { name: 'idx_search' }
);
travelListingSchema.index({ seed_key: 1 }, { unique: true, sparse: true, name: 'uq_seed_key' });

module.exports = mongoose.model('TravelListing', travelListingSchema);
