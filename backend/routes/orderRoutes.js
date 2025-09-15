const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const Customer = require("../models/Customer");

// POST /api/orders → create new order
router.post("/", async (req, res) => {
  try {
    const { customerId, amount, items } = req.body;

    const customer = await Customer.findById(customerId);
    if (!customer) return res.status(404).json({ message: "Customer not found" });

    const newOrder = new Order({ customerId, amount, items });
    await newOrder.save();

    // update customer's totalSpent + lastPurchase
    customer.totalSpent += amount;
    customer.lastPurchase = newOrder.date;
    await customer.save();

    res.status(201).json(newOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/orders → all orders
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().populate("customerId", "name email");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders/:customerId → orders of one customer
router.get("/:customerId", async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.params.customerId });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
