const { ethers } = require("ethers");
const Listing = require("../models/Listing");
const Order = require("../models/Order");
const farmMartABI = require("../contract/farmMartABI.json"); // import JSON ABI

/**
 * Setup contract event listeners
 */
function setupEventListeners() {
  const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

  const contract = new ethers.Contract(
    process.env.CONTRACT_ADDRESS,
    farmMartABI.abi, // JSON has "abi" key
    provider
  );

  console.log("👂 Listening for FarmMart events...");

  // LISTED
  contract.on(
    "Listed",
    async (id, farmer, produce, unit, unitPrice, available) => {
      try {
        await Listing.findOneAndUpdate(
          { listingId: Number(id) },
          {
            listingId: Number(id),
            farmer,
            produce,
            unit,
            unitPrice: unitPrice.toString(),
            available: Number(available),
            active: true,
          },
          { upsert: true, new: true }
        );
        console.log(`📦 Listing ${id} saved to DB`);
      } catch (err) {
        console.error("❌ Error saving listing:", err);
      }
    }
  );

  // ORDER CREATED
  contract.on(
    "OrderCreated",
    async (orderId, listingId, buyer, quantity, totalPrice) => {
      try {
        await Order.findOneAndUpdate(
          { orderId: Number(orderId) },
          {
            orderId: Number(orderId),
            listingId: Number(listingId),
            buyer,
            quantity: Number(quantity),
            totalPrice: totalPrice.toString(),
            farmerConfirmed: false,
            buyerConfirmed: false,
            released: false,
          },
          { upsert: true, new: true }
        );
        console.log(`🛒 Order ${orderId} saved to DB`);
      } catch (err) {
        console.error("❌ Error saving order:", err);
      }
    }
  );

  // FARMER CONFIRMED
  contract.on("FarmerConfirmed", async (orderId) => {
    try {
      await Order.updateOne(
        { orderId: Number(orderId) },
        { farmerConfirmed: true }
      );
      console.log(`✅ Farmer confirmed order ${orderId}`);
    } catch (err) {
      console.error("❌ Error updating farmer confirmation:", err);
    }
  });

  // BUYER CONFIRMED
  contract.on("BuyerConfirmed", async (orderId) => {
    try {
      await Order.updateOne(
        { orderId: Number(orderId) },
        { buyerConfirmed: true }
      );
      console.log(`✅ Buyer confirmed order ${orderId}`);
    } catch (err) {
      console.error("❌ Error updating buyer confirmation:", err);
    }
  });

  // RELEASED
  contract.on("Released", async (orderId, amount) => {
    try {
      await Order.updateOne({ orderId: Number(orderId) }, { released: true });
      console.log(
        `💸 Payment released for order ${orderId}, amount: ${amount.toString()}`
      );
    } catch (err) {
      console.error("❌ Error updating release status:", err);
    }
  });

  // REFUNDED
  contract.on("Refunded", async (orderId, amount) => {
    console.log(`↩️ Order ${orderId} refunded amount: ${amount.toString()}`);
  });
}

module.exports = { setupEventListeners };
