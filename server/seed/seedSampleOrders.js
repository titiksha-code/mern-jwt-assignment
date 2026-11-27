require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Order = require('../models/Order');
const { SAMPLE_ORDERS } = require('./sampleOrdersData');

const runSeed = async () => {
  try {
    await connectDB();
    await Order.deleteMany({});
    const created = await Order.insertMany(SAMPLE_ORDERS);
    console.log(`Seeded ${created.length} sample orders.`);

    const aggregated = await Order.aggregate([
      { $match: { status: 'shipped' } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } }
    ]);
    console.log('Aggregation result (total sales per category):');
    console.table(aggregated);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();

