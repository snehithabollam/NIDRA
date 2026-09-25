const mongoose = require("mongoose");

const emergencySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    type: {
      type: String,
      enum: ["SOS", "Journey Alert", "Missed Check-in"],
      default: "SOS"
    },

    latitude: {
      type: Number,
      required: true
    },

    longitude: {
      type: Number,
      required: true
    },

    status: {
      type: String,
      enum: ["Active", "Cancelled", "Resolved"],
      default: "Active"
    },

    message: {
      type: String,
      default: "Emergency assistance may be required."
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Emergency", emergencySchema);