const Notification = require("../models/Notification");

const createNotification = async (req, res) => {
  try {
    const {
      type,
      title,
      message,
      latitude,
      longitude
    } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        message: "Title and message are required"
      });
    }

    const notification = await Notification.create({
      user: req.user.id,
      type: type || "SOS",
      title,
      message,
      latitude,
      longitude
    });

    res.status(201).json({
      message: "Notification created successfully",
      notification
    });

  } catch (error) {
    console.error("Create notification error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};


const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    res.json({
      count: notifications.length,
      notifications
    });

  } catch (error) {
    console.error("Get notifications error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};


const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      {
        read: true
      },
      {
        new: true
      }
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found"
      });
    }

    res.json({
      message: "Notification marked as read",
      notification
    });

  } catch (error) {
    console.error("Mark notification error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};


module.exports = {
  createNotification,
  getNotifications,
  markNotificationRead
};