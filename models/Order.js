const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: Number, required: true, unique: true },
    listingId: Number,
    buyer: String,
    quantity: Number,
    totalPrice: String,
    farmerConfirmed: Boolean,
    buyerConfirmed: Boolean,
    released: Boolean,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
