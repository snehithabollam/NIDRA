const Emergency = require("../models/Emergency");

// Create SOS emergency
const createEmergency = async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      message
    } = req.body;

    if (
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        message: "Location is required for an SOS alert"
      });
    }

    const emergency = await Emergency.create({
      user: req.user.id,
      type: "SOS",
      latitude,
      longitude,
      message:
        message ||
        "Emergency assistance may be required."
    });

    res.status(201).json({
      message: "SOS emergency activated",
      emergency
    });
  } catch (error) {
    console.error("Create emergency error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};

// Get current user's emergency events
const getEmergencies = async (req, res) => {
  try {
    const emergencies = await Emergency.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.json({
      count: emergencies.length,
      emergencies
    });
  } catch (error) {
    console.error("Get emergencies error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};

// Cancel an active SOS
const cancelEmergency = async (req, res) => {
  try {
    const emergency = await Emergency.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
        status: "Active"
      },
      {
        status: "Cancelled"
      },
      {
        new: true
      }
    );

    if (!emergency) {
      return res.status(404).json({
        message: "Active emergency not found"
      });
    }

    res.json({
      message: "SOS emergency cancelled",
      emergency
    });
  } catch (error) {
    console.error("Cancel emergency error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  createEmergency,
  getEmergencies,
  cancelEmergency
};