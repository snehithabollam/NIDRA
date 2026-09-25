const express = require("express");

const {
  createReport,
  getReports
} = require("../controllers/reportController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Create a new safety report
router.post("/", protect, createReport);

// Get all safety reports
router.get("/", protect, getReports);

module.exports = router;