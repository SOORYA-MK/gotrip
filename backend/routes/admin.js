const express = require('express');
const { getDashboardStats, getAllUsers, updateUserStatus } = require('../controllers/adminController');
const { authenticate, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUserStatus);

module.exports = router;
