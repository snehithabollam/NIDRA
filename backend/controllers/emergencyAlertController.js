const EmergencyAlert = require("../models/EmergencyAlert");

// Create an emergency alert for a contact
const createEmergencyAlert = async (req, res) => {
  try {
    const {
      emergency,
      contactName,
      contactPhone,
      message,
      locationLink
    } = req.body;

    if (
      !emergency ||
      !contactName ||
      !contactPhone ||
      !message ||
      !locationLink
    ) {
      return res.status(400).json({
        message: "All emergency alert details are required"
      });
    }

    const alert = await EmergencyAlert.create({
      emergency,
      user: req.user.id,
      contactName,
      contactPhone,
      message,
      locationLink,
      status: "Prepared"
    });

    res.status(201).json({
      message: "Emergency alert prepared successfully",
      alert
    });
  } catch (error) {
    console.error("Create emergency alert error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};


// Get emergency alerts of logged-in user
const getEmergencyAlerts = async (req, res) => {
  try {
    const alerts = await EmergencyAlert.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.json({
      count: alerts.length,
      alerts
    });
  } catch (error) {
    console.error("Get emergency alerts error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};


// Update emergency alert status
const updateEmergencyAlertStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Prepared", "Sent", "Failed"].includes(status)) {
      return res.status(400).json({
        message: "Invalid alert status"
      });
    }

    const alert = await EmergencyAlert.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      {
        status
      },
      {
        returnDocument: "after"
      }
    );

    if (!alert) {
      return res.status(404).json({
        message: "Emergency alert not found"
      });
    }

    res.json({
      message: "Emergency alert status updated",
      alert
    });
  } catch (error) {
    console.error("Update emergency alert status error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};
module.exports = {
  createEmergencyAlert,
  getEmergencyAlerts,
  updateEmergencyAlertStatus
};