const express = require('express');
const { getAdminDashboard, getManagerDashboard } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Server-side protection: must be authenticated AND have role 'admin'
router.get('/', protect, authorize('admin'), getAdminDashboard);

// Manager route: accessible to 'manager' and 'admin'
router.get('/manager', protect, authorize('manager', 'admin'), getManagerDashboard);

module.exports = router;

