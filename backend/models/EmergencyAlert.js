const mongoose = require("mongoose");

const emergencyAlertSchema = new mongoose.Schema(
  {
    emergency: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Emergency",
      required: true
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    contactName: {
      type: String,
      required: true
    },

    contactPhone: {
      type: String,
      required: true
    },

    message: {
      type: String,
      required: true
    },

    locationLink: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["Prepared", "Sent", "Failed"],
      default: "Prepared"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "EmergencyAlert",
  emergencyAlertSchema
);