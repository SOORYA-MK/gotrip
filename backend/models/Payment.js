const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    booking_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    order_id: { type: String, default: null, index: true },
    payment_id: { type: String, default: null, index: true },

    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },

    status: { type: String, enum: ['pending', 'success', 'failed', 'refunded'], default: 'pending', index: true },
    gateway: { type: String, enum: ['razorpay', 'mock'], default: 'razorpay' },
    method: { type: String, default: null },

    paid_at: { type: Date, default: null },
    gateway_response: { type: Object, default: null },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);

module.exports = mongoose.model('Payment', paymentSchema);
