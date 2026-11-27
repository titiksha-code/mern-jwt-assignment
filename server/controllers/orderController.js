const Order = require('../models/Order');
const { createHttpError } = require('../middleware/authMiddleware');
const { SAMPLE_ORDERS } = require('../seed/sampleOrdersData');

const ALLOWED_STATUSES = ['pending', 'shipped', 'cancelled'];

/**
 * @desc    Calculate total sales per category for shipped orders using MongoDB Aggregation
 * @route   GET /api/orders/sales-by-category
 * @access  Private
 */
const getSalesByCategory = async (req, res, next) => {
  try {
    const pipeline = [
      { $match: { status: 'shipped' } },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ];

    const results = await Order.aggregate(pipeline);

    res.status(200).json({
      success: true,
      pipeline,
      results
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    List orders (raw collection documents for comparing with aggregation output)
 * @route   GET /api/orders
 * @access  Private
 */
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new order document
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = async (req, res, next) => {
  try {
    const { customerName, category, amount, status } = req.body || {};

    if (!customerName || typeof customerName !== 'string' || !customerName.trim()) {
      return next(createHttpError('Customer name is required', 400));
    }
    if (!category || typeof category !== 'string' || !category.trim()) {
      return next(createHttpError('Category is required', 400));
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return next(createHttpError('Amount must be a positive number', 400));
    }

    const orderStatus = status ? String(status).toLowerCase() : 'shipped';
    if (!ALLOWED_STATUSES.includes(orderStatus)) {
      return next(createHttpError('Status must be pending, shipped, or cancelled', 400));
    }

    const order = await Order.create({
      customerName: customerName.trim(),
      category: category.trim(),
      amount: numericAmount,
      status: orderStatus
    });

    res.status(201).json({
      success: true,
      order
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Insert sample order documents into MongoDB so aggregation can be tested immediately
 * @route   POST /api/orders/seed
 * @access  Private
 */
const seedOrders = async (req, res, next) => {
  try {
    const existingCount = await Order.countDocuments();
    if (existingCount > 0 && !req.query.reset) {
      return res.status(200).json({
        success: true,
        message: 'Sample orders already exist in the database',
        insertedCount: 0,
        totalCount: existingCount
      });
    }

    if (req.query.reset === 'true') {
      await Order.deleteMany({});
    }

    const inserted = await Order.insertMany(SAMPLE_ORDERS);
    res.status(201).json({
      success: true,
      message: `Inserted ${inserted.length} sample orders`,
      insertedCount: inserted.length,
      totalCount: inserted.length
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSalesByCategory,
  getOrders,
  createOrder,
  seedOrders
};

