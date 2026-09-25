const express = require("express");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const reportRoutes = require("./routes/reportRoutes");
const contactRoutes = require("./routes/contactRoutes");

const emergencyRoutes = require("./routes/emergencyRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const emergencyAlertRoutes = require("./routes/emergencyAlertRoutes");
const aiRoutes = require("./routes/aiRoutes");
const app = express();
app.disable("etag");

app.use((req, res, next) => {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});
connectDB();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/emergencies", emergencyRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/emergency-alerts", emergencyAlertRoutes);
app.use("/api/ai", aiRoutes);
app.get("/", (req, res) => {
    res.json({
        message: "NIDRA Backend is running 🚀"
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`NIDRA server running on port ${PORT}`);
});