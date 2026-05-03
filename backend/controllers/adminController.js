const User = require('../models/User');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const [totalUsers, totalBookings, confirmedBookings, pendingBookings, totalRevenue] =
      await Promise.all([
        User.countDocuments({ role: 'user' }),
        Booking.countDocuments({}),
        Booking.countDocuments({ status: 'confirmed' }),
        Booking.countDocuments({ status: 'pending' }),
        Payment.aggregate([
          { $match: { status: 'success' } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
      ]);

    const revenueAgg = Array.isArray(totalRevenue) && totalRevenue.length ? totalRevenue[0].total : 0;

    const recentBookings = await Booking.find({})
      .sort({ created_at: -1 })
      .limit(10)
      .populate('user_id', 'name')
      .populate('listing_id', 'title')
      .lean();

    const revenueByType = await Payment.aggregate([
      { $match: { status: 'success' } },
      {
        $lookup: {
          from: 'bookings',
          localField: 'booking_id',
          foreignField: '_id',
          as: 'booking',
        },
      },
      { $unwind: '$booking' },
      {
        $group: {
          _id: '$booking.travel_type',
          bookings: { $sum: 1 },
          revenue: { $sum: '$amount' },
        },
      },
      { $project: { _id: 0, travel_type: '$_id', bookings: 1, revenue: 1 } },
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalBookings,
          confirmedBookings,
          pendingBookings,
          totalRevenue: revenueAgg,
        },
        recentBookings: recentBookings.map((b) => ({
          ...b,
          id: b._id.toString(),
          user_name: b.user_id?.name,
          title: b.listing_id?.title,
        })),
        revenueByType,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Admin
const getAllUsers = async (req, res, next) => {
  try {
    const rows = await User.find({}).select('name email phone role is_active created_at').sort({ created_at: -1 }).lean();
    res.json({
      success: true,
      data: rows.map((u) => ({
        ...u,
        id: u._id.toString(),
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/admin/users/:id
// @desc    Update user status
// @access  Admin
const updateUserStatus = async (req, res, next) => {
  try {
    const { is_active } = req.body;
    await User.updateOne({ _id: req.params.id }, { $set: { is_active: !!is_active } });
    res.json({ success: true, message: 'User status updated.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getAllUsers, updateUserStatus };
