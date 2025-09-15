const mongoose = require('mongoose');

const CampaignSchema = new mongoose.Schema({
  title: { type: String, required: true },
  message: String,
  segment: String,
  createdAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['pending','sent'], default: 'pending' },
  targetedCount: { type: Number, default: 0 },
  sentLog: [String] // store customer IDs or messages for mock send
});

module.exports = mongoose.model('Campaign', CampaignSchema);
