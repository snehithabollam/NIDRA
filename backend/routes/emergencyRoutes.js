const express = require("express");

const {
  createEmergency,
  getEmergencies,
  cancelEmergency
} = require("../controllers/emergencyController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Activate SOS
router.post("/", protect, createEmergency);

// Get user's emergency history
router.get("/", protect, getEmergencies);

// Cancel active SOS
router.put("/:id/cancel", protect, cancelEmergency);

module.exports = router;