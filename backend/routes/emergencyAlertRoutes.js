const express = require("express");

const {
  createEmergencyAlert,
  getEmergencyAlerts,
  updateEmergencyAlertStatus
} = require("../controllers/emergencyAlertController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Create emergency alert
router.post("/", protect, createEmergencyAlert);

// Get logged-in user's emergency alerts
router.get("/", protect, getEmergencyAlerts);
router.put("/:id/status", protect, updateEmergencyAlertStatus);
module.exports = router;