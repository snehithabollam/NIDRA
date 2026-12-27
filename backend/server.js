const express = require("express");
const cors = require("cors");
const http = require("http");
const liveLocationRoutes = require("./routes/liveLocationRoutes");
const { Server } = require("socket.io");

require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const reportRoutes = require("./routes/reportRoutes");
const contactRoutes = require("./routes/contactRoutes");
const emergencyRoutes = require("./routes/emergencyRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const emergencyAlertRoutes = require("./routes/emergencyAlertRoutes");
const aiRoutes = require("./routes/aiRoutes");
const profileRoutes = require("./routes/profileRoutes");
const app = express();
// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

// Make Socket.IO available to future controllers
app.set("io", io);

app.disable("etag");

app.use((req, res, next) => {
    res.setHeader(
        "Cache-Control",
        "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    next();
});

connectDB();

app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({
  extended: true,
  limit: "5mb"
}));
// Existing API routes — preserved
app.use("/api/auth", authRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/contacts", contactRoutes);
app.use("/api/emergencies", emergencyRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/emergency-alerts", emergencyAlertRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/live-location", liveLocationRoutes);
app.use("/api/profile", profileRoutes);
app.get("/", (req, res) => {
    res.json({
        message: "NIDRA Backend is running 🚀"
    });
});

// Basic Socket.IO connection test
io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("Socket disconnected:", socket.id);
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
    console.log(`NIDRA server running on port ${PORT}`);
    console.log("Socket.IO is ready 🚀");
});
