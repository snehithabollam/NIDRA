
const mongoose = require("mongoose");
const LiveLocation = require("../models/LiveLocation");
const User = require("../models/User");

// Start a new live location sharing session
const startSharing = async (req, res) => {
  try {
    const { viewerEmails, durationMinutes = 60 } = req.body;

    // Validate viewer emails
    if (
      !Array.isArray(viewerEmails) ||
      viewerEmails.length === 0 ||
      viewerEmails.length > 10
    ) {
      return res.status(400).json({
        message: "Select between 1 and 10 authorized viewers"
      });
    }

    // Validate sharing duration
    if (
      !Number.isInteger(durationMinutes) ||
      durationMinutes < 5 ||
      durationMinutes > 1440
    ) {
      return res.status(400).json({
        message: "Duration must be between 5 and 1440 minutes"
      });
    }

    // Normalize and remove duplicate emails
    const emails = [
      ...new Set(
        viewerEmails.map(email =>
          typeof email === "string"
            ? email.trim().toLowerCase()
            : ""
        )
      )
    ];

    if (emails.some(email => !email || !email.includes("@"))) {
      return res.status(400).json({
        message: "Please provide valid email addresses"
      });
    }

    // Find registered NIDRA users
    const viewers = await User.find({
      email: { $in: emails }
    }).select("_id email");

    // Do not create a session if any email is unregistered
    if (viewers.length !== emails.length) {
      return res.status(404).json({
        message: "One or more viewer email addresses are not registered"
      });
    }

    // Prevent users from authorizing themselves
    if (viewers.some(viewer => viewer._id.toString() === req.user.id)) {
      return res.status(400).json({
        message: "You cannot add yourself as a viewer"
      });
    }

    const expiresAt = new Date(
      Date.now() + durationMinutes * 60 * 1000
    );

    const session = await LiveLocation.create({
      owner: req.user.id,
      authorizedViewers: viewers.map(viewer => viewer._id),
      expiresAt
    });

    res.status(201).json({
      message: "Live location sharing started",
      session
    });

  } catch (error) {
    console.error("Start sharing error:", error);

    res.status(500).json({
      message: "Unable to start location sharing"
    });
  }
};


// Update the owner's latest GPS location
const updateLocation = async (req, res) => {
  try {
    const { latitude, longitude, accuracy } = req.body;

    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        message: "Please provide valid latitude and longitude"
      });
    }

    if (
      accuracy !== undefined &&
      (
        typeof accuracy !== "number" ||
        !Number.isFinite(accuracy) ||
        accuracy < 0
      )
    ) {
      return res.status(400).json({
        message: "Invalid location accuracy"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid sharing session ID"
      });
    }

    const session = await LiveLocation.findOne({
      _id: req.params.id,
      owner: req.user.id,
      status: "active",
      expiresAt: { $gt: new Date() }
    });

    if (!session) {
      return res.status(404).json({
        message: "Active sharing session not found"
      });
    }

    session.location = {
      latitude,
      longitude,
      accuracy: accuracy ?? null
    };

    await session.save();

    res.json({
      message: "Location updated successfully",
      location: session.location
    });

  } catch (error) {
    console.error("Update location error:", error);

    res.status(500).json({
      message: "Unable to update location"
    });
  }
};

// View a shared location
// View a shared location
const getSharedLocation = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid sharing session ID"
      });
    }

    // Find the session without filtering its status or expiry
    const session = await LiveLocation.findById(
      req.params.id
    ).populate("owner", "name");

    if (!session) {
      return res.status(404).json({
        message: "Sharing session not found"
      });
    }

    // Check authorization before revealing session status
    const isOwner =
      session.owner._id.toString() === req.user.id;

    const isAuthorizedViewer =
      session.authorizedViewers.some(
        viewer => viewer.toString() === req.user.id
      );

    if (!isOwner && !isAuthorizedViewer) {
      return res.status(404).json({
        message: "Sharing session not found or access denied"
      });
    }

    // Give authorized users a clear stopped-session message
    if (session.status === "stopped") {
      return res.status(410).json({
        message: "Sharing has been stopped by the owner."
      });
    }

    // Check whether the session has expired
    if (session.expiresAt <= new Date()) {
      return res.status(410).json({
        message: "This sharing session has expired."
      });
    }

    res.json({
      message: "Shared location retrieved successfully",
      session
    });

  } catch (error) {
    console.error("Get shared location error:", error);

    res.status(500).json({
      message: "Unable to retrieve shared location"
    });
  }
};
// Stop sharing (only the owner can stop it)
const stopSharing = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid sharing session ID"
      });
    }

    const session = await LiveLocation.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user.id,
        status: "active"
      },
      {
        status: "stopped"
      },
      {
        new: true
      }
    );

    if (!session) {
      return res.status(404).json({
        message: "Active sharing session not found"
      });
    }

    res.json({
      message: "Live location sharing stopped successfully"
    });

  } catch (error) {
    console.error("Stop sharing error:", error);

    res.status(500).json({
      message: "Unable to stop location sharing"
    });
  }
};


module.exports = {
  startSharing,
  updateLocation,
  getSharedLocation,
  stopSharing
};
