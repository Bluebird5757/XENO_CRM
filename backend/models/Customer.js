const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: String,
  phone: String,
  joinedAt: { type: Date, default: Date.now },
  lastPurchase: Date,
  totalSpent: { type: Number, default: 0 },
  purchases: [
    {
      date: Date,
      amount: Number,
      items: [String]
    }
  ]
});

module.exports = mongoose.model('Customer', CustomerSchema);
