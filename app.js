const express = require("express");
const cors = require("cors");
require("dotenv").config();

const ipfsRoutes = require("./routes/ipfs");

const app = express();
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/ipfs", ipfsRoutes);

module.exports = app;
