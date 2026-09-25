const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    type: {
      type: String,
      enum: ["SOS", "Alert", "Journey"],
      default: "SOS"
    },

    title: {
      type: String,
      required: true
    },

    message: {
      type: String,
      required: true
    },

    latitude: {
      type: Number
    },

    longitude: {
      type: Number
    },

    read: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "Notification",
  notificationSchema
);