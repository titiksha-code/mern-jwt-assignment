const express = require('express');
const {
  getSalesByCategory,
  getOrders,
  createOrder,
  seedOrders
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/sales-by-category', protect, getSalesByCategory);
router.get('/', protect, getOrders);
router.post('/', protect, createOrder);
router.post('/seed', protect, seedOrders);

module.exports = router;

