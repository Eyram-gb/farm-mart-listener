const express = require("express");
const order = require("../models/Order");
const router = express.Router();

// Create order (after contract event "OrderCreated")
router.post("/", async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all orders
router.get("/", async (req, res) => {
  const orders = await order.find();
  res.json(orders);
});

module.exports = router;
