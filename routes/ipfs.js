require("dotenv").config();
const express = require("express");
const multer = require("multer");
const fs = require("fs");
const { PinataSDK } = require("pinata");
const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Updated initialization - prefer JWT over API keys
const pinata = new PinataSDK({
  pinataJwt: process.env.PINATA_JWT, // Recommended approach
  // Alternative: still works but JWT is preferred
  // pinataApiKey: process.env.PINATA_API_KEY,
  // pinataSecretApiKey: process.env.PINATA_SECRET_API_KEY,
});

// Upload image to IPFS
router.post("/upload", upload.single("file"), async (req, res) => {
  try {
    console.log("📁 File uploading to IPFS:", req.file);

    // Convert file to File object (new SDK approach)
    const fileBuffer = fs.readFileSync(req.file.path);
    const blob = new Blob([fileBuffer]);
    const file = new File([blob], req.file.originalname || "uploaded-file", {
      type: req.file.mimetype || "application/octet-stream",
    });

    // Use new upload method
    const result = await pinata.upload.file(file);

    // Clean up local file
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      cid: result.cid, // Updated property name
      url: `https://gateway.pinata.cloud/ipfs/${result.cid}`,
      result: result, // Include full result for debugging
    });
    console.log("📁 File uploaded to IPFS:", result.cid);
  } catch (err) {
    console.error("❌ IPFS upload error:", err);

    // Clean up file even if upload fails
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
