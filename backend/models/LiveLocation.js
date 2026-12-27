
const mongoose = require("mongoose");

const liveLocationSchema = new mongoose.Schema(
  {
    // User who owns and starts the sharing session
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    // Users explicitly authorized to view this location
    authorizedViewers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],

    // Most recently shared GPS coordinates
    location: {
      latitude: {
        type: Number,
        min: -90,
        max: 90,
        default: null
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180,
        default: null
      },
      accuracy: {
        type: Number,
        default: null
      }
    },

    status: {
      type: String,
      enum: ["active", "stopped"],
      default: "active"
    },

    // When this sharing session expires
    expiresAt: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// MongoDB automatically deletes expired sessions.
// Authorization must still check expiresAt and status.
liveLocationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

module.exports = mongoose.model(
  "LiveLocation",
  liveLocationSchema
);
