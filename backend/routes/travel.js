const express = require('express');
const {
  searchListings, getListing, getFeatured, createListing, updateListing, getDestinations,
} = require('../controllers/travelController');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/featured', getFeatured);
router.get('/destinations', getDestinations);
router.get('/', searchListings);
router.get('/:id', getListing);

// Admin routes
router.post('/', authenticate, adminOnly, createListing);
router.put('/:id', authenticate, adminOnly, updateListing);

module.exports = router;
