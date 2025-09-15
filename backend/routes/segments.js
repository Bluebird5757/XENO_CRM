const express = require("express");
const router = express.Router();
const Customer = require("../models/Customer");

// POST /api/segments/preview
// body: { rules: [{ field, operator, value }], logic: "AND"/"OR" }
router.post("/preview", async (req, res) => {
  try {
    const { rules, logic } = req.body;
    if (!rules || rules.length === 0) {
      return res.status(400).json({ message: "No rules provided" });
    }

    // Build MongoDB query
    const conditions = rules.map((r) => {
      if (r.field === "totalSpent") {
        return { totalSpent: { [opToMongo(r.operator)]: Number(r.value) } };
      }

      if (r.field === "joinedAt") {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - Number(r.value)); // days ago
        return { joinedAt: { [opToMongo(r.operator)]: cutoff } };
      }

      if (r.field === "lastPurchase") {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - Number(r.value)); // inactive days
        return { lastPurchase: { [opToMongo(r.operator)]: cutoff } };
      }

      return {};
    });

    // Combine conditions with AND / OR
    const query = logic === "OR" ? { $or: conditions } : { $and: conditions };

    // Execute query
    const customers = await Customer.find(query);

    res.json({
      count: customers.length,
      customers,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// helper: map operator symbols to MongoDB
function opToMongo(op) {
  switch (op) {
    case ">": return "$gt";
    case "<": return "$lt";
    case "=": return "$eq";
    default: return "$eq";
  }
}

module.exports = router;
