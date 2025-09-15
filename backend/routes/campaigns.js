const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');
const Customer = require('../models/Customer');

// GET all campaigns
router.get('/', async (req, res) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create campaign
router.post('/', async (req, res) => {
  try {
    const { title, message, segment } = req.body;
    // determine targeted customers by segment (simple implementation)
    let query = {};
    if (segment === 'high_spenders') {
      query = { totalSpent: { $gte: 20000 } };
    } else if (segment === 'inactive_60') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 60);
      query = { $or: [{ lastPurchase: { $lt: cutoff } }, { lastPurchase: { $exists: false } }] };
    } else if (segment === 'new_30') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 30);
      query = { joinedAt: { $gte: cutoff } };
    }

    const targets = await Customer.find(query);
    const campaign = new Campaign({
      title,
      message,
      segment,
      targetedCount: targets.length,
      status: 'pending'
    });
    await campaign.save();
    res.status(201).json({ campaign, targetsCount: targets.length });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST send campaign (mock)
router.post('/:id/send', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ error: 'Campaign missing' });

    // Recompute targets
    let query = {};
    if (campaign.segment === 'high_spenders') {
      query = { totalSpent: { $gte: 20000 } };
    } else if (campaign.segment === 'inactive_60') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 60);
      query = { $or: [{ lastPurchase: { $lt: cutoff } }, { lastPurchase: { $exists: false } }] };
    } else if (campaign.segment === 'new_30') {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 30);
      query = { joinedAt: { $gte: cutoff } };
    }
    const targets = await Customer.find(query);

    // MOCK sending: record messages in sentLog and set status to 'sent'
    campaign.sentLog = targets.map(t => `Message to ${t._id} (${t.email || t.phone || 'no-contact'})`);
    campaign.status = 'sent';
    campaign.targetedCount = targets.length;
    await campaign.save();

    res.json({ ok: true, sentTo: targets.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
