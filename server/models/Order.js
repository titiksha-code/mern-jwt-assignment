const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [1, 'Amount must be greater than 0']
    },
    status: {
      type: String,
      enum: ['pending', 'shipped', 'cancelled'],
      default: 'shipped'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);

