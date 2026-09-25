const express = require("express");

const {
  createContact,
  getContacts,
  deleteContact,
  updateContact
} = require("../controllers/contactController");

const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Add emergency contact
router.post("/", protect, createContact);

// Get logged-in user's contacts
router.get("/", protect, getContacts);

// Delete emergency contact
router.delete("/:id", protect, deleteContact);
router.put("/:id", protect, updateContact);
module.exports = router;