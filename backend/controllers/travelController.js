const TravelListing = require('../models/TravelListing');

const parseSort = (sort) => {
  switch (sort) {
    case 'price_desc':
      return { price: -1 };
    case 'departure_asc':
      return { departure_time: 1 };
    case 'departure_desc':
      return { departure_time: -1 };
    case 'rating_desc':
      return { rating: -1 };
    case 'price_asc':
    default:
      return { price: 1 };
  }
};

const startEndOfDate = (dateStr) => {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const end = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  return { start, end };
};

// @route   GET /api/travel
// @desc    Search travel listings with filters
// @access  Public
const searchListings = async (req, res, next) => {
  try {
    const {
      type,
      source,
      destination,
      date,
      min_price,
      max_price,
      class_type,
      sort = 'price_asc',
      page = 1,
      limit = 12,
    } = req.query;

    const filter = {
      is_active: true,
      available_seats: { $gt: 0 },
    };

    if (type) filter.type = type;
    if (source) filter.source = { $regex: source, $options: 'i' };
    if (destination) filter.destination = { $regex: destination, $options: 'i' };

    if (date) {
      const range = startEndOfDate(date);
      if (range) filter.departure_time = { $gte: range.start, $lte: range.end };
    }

    if (min_price) filter.price = { ...(filter.price || {}), $gte: Number(min_price) };
    if (max_price) filter.price = { ...(filter.price || {}), $lte: Number(max_price) };

    if (class_type) filter.class_type = class_type;

    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 12;
    const skip = (pageNum - 1) * limitNum;

    const sortSpec = parseSort(sort);

    const [total, rows] = await Promise.all([
      TravelListing.countDocuments(filter),
      TravelListing.find(filter).sort(sortSpec).skip(skip).limit(limitNum).lean(),
    ]);

    res.json({
      success: true,
      data: rows,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/travel/:id
// @desc    Get single travel listing
// @access  Public
const getListing = async (req, res, next) => {
  try {
    const listing = await TravelListing.findOne({ _id: req.params.id, is_active: true }).lean();

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found.' });
    }

    res.json({ success: true, data: listing });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/travel/featured
// @desc    Get featured/popular listings
// @access  Public
const getFeatured = async (req, res, next) => {
  try {
    const [flights, buses, packages] = await Promise.all([
      TravelListing.find({ type: 'flight', is_active: true }).sort({ rating: -1 }).limit(4).lean(),
      TravelListing.find({ type: 'bus', is_active: true }).sort({ rating: -1 }).limit(4).lean(),
      TravelListing.find({ type: 'package', is_active: true }).sort({ rating: -1 }).limit(4).lean(),
    ]);

    res.json({
      success: true,
      data: { flights, buses, packages },
    });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/travel (Admin)
// @desc    Create new travel listing
// @access  Admin
const createListing = async (req, res, next) => {
  try {
    const doc = await TravelListing.create({
      ...req.body,
      is_active: req.body.is_active ?? true,
      amenities: Array.isArray(req.body.amenities) ? req.body.amenities : req.body.amenities ? [req.body.amenities] : [],
      available_seats: req.body.available_seats ?? 50,
      total_seats: req.body.total_seats ?? 50,
      class_type: req.body.class_type ?? 'economy',
      rating: req.body.rating ?? 4.0,
    });

    res.status(201).json({
      success: true,
      message: 'Listing created successfully.',
      id: doc._id.toString(),
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/travel/:id (Admin)
// @desc    Update travel listing
// @access  Admin
const updateListing = async (req, res, next) => {
  try {
    const { price, available_seats, is_active } = req.body;

    await TravelListing.updateOne(
      { _id: req.params.id },
      {
        $set: {
          ...(price !== undefined ? { price: Number(price) } : {}),
          ...(available_seats !== undefined ? { available_seats: Number(available_seats) } : {}),
          ...(is_active !== undefined ? { is_active: !!is_active } : {}),
        },
      }
    );

    res.json({ success: true, message: 'Listing updated.' });
  } catch (error) {
    next(error);
  }
};

// Get popular destinations for homepage
const getDestinations = async (req, res, next) => {
  try {
    const rows = await TravelListing.aggregate([
      { $match: { is_active: true } },
      {
        $group: {
          _id: { destination: '$destination', type: '$type' },
          trip_count: { $sum: 1 },
          min_price: { $min: '$price' },
          rating: { $max: '$rating' },
        },
      },
      { $sort: { trip_count: -1 } },
      { $limit: 8 },
      {
        $project: {
          _id: 0,
          destination: '$_id.destination',
          type: '$_id.type',
          trip_count: 1,
          min_price: 1,
          rating: 1,
        },
      },
    ]);

    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  searchListings,
  getListing,
  getFeatured,
  createListing,
  updateListing,
  getDestinations,
};
