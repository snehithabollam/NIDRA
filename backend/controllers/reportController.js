const Report = require("../models/Report");

const createReport = async (req, res) => {
  try {
    console.log("🔥 CREATE REPORT CALLED");
    console.log("🔥 REPORT DATA:", req.body);
    const {
      type,
      location,
      latitude,
      longitude,
      description,
      severity
    } = req.body;

    if (!type || !location || !description || !severity) {
      return res.status(400).json({
        message: "Please provide all report details"
      });
    }

    const report = await Report.create({
      type,
      location,
      latitude,
      longitude,
      description,
      severity,
      reportedBy: req.user ? req.user.id : null
    });
console.log("🔥🔥 REPORT SAVED:", report);
    res.status(201).json({
      message: "Safety report submitted successfully",
      report
    });

  } catch (error) {
    console.error("Create report error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};

const getReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .sort({ createdAt: -1 });

    res.json({
      count: reports.length,
      reports
    });

  } catch (error) {
    console.error("Get reports error:", error);

    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  createReport,
  getReports
};