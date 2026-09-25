const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: true
    },

    location: {
      type: String,
      required: true
    },

    latitude: {
      type: Number
    },

    longitude: {
      type: Number
    },

    description: {
      type: String,
      required: true
    },

    severity: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: true
    },

    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false
    },

    status: {
      type: String,
      enum: ["Active", "Reviewed", "Resolved"],
      default: "Active"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Report", reportSchema);