require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const listingsRouter = require("./routes/listings");
const ordersRouter = require("./routes/orders");
const ipfsRouter = require("./routes/ipfs");
const { setupEventListeners } = require("./listeners/contractEvents");

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/listings", listingsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/ipfs", ipfsRouter);


// MongoDB + Server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected");

    // Start Express server
    app.listen(process.env.PORT || 4000, () =>
      console.log(`🚀 Server running on port ${process.env.PORT || 4000}`)
    );

    // Start contract listeners
    setupEventListeners();
  })
  .catch((err) => console.error(err));
