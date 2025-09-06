const express = require("express");
const Listing = require("../models/Listing");
const router = express.Router();

// Create listing (after contract event "Listed")
router.post("/", async (req, res) => {
  try {
    const listing = new Listing(req.body);
    await listing.save();
    res.json(listing);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all listings
router.get("/", async (req, res) => {
  const listings = await Listing.find();
  res.json(listings);
});

module.exports = router;
