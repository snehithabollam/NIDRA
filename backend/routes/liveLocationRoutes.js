
const express = require("express");

const {
  startSharing,
  updateLocation,
  getSharedLocation,
  stopSharing
} = require("../controllers/liveLocationController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Start a sharing session
router.post("/start", protect, startSharing);

// Update GPS coordinates
router.put("/:id/location", protect, updateLocation);

// View an authorized sharing session
router.get("/:id", protect, getSharedLocation);

// Stop sharing
router.put("/:id/stop", protect, stopSharing);

module.exports = router;
