    const mongoose = require("mongoose");

    const listingSchema = new mongoose.Schema(
      {
        listingId: { type: Number, required: true, unique: true },
        farmer: String,
        produce: String,
        unit: String,
        unitPrice: String,
        available: Number,
        active: Boolean,
        metadata: String,
      },
      { timestamps: true }
    );

    module.exports = mongoose.model("Listing", listingSchema);
