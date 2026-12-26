
const express = require("express");
const cors = require("cors");

const hotelRoutes = require("../routes/hotelRoutes");
const roomRoutes = require("../routes/roomRoutes");
const authRoutes = require("../routes/authRoutes");
const bookingRoutes = require("../routes/bookingRoutes");
const paymentRoutes = require("../routes/paymentRoutes");

const errorHandler = require("./middleware/errorHandler");

const app = express();

// CORS Configuration
app.use(
    cors({
        origin: "http://localhost:5173",
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization", "Idempotency-Key"],
    })
);

// Middleware
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/hotels", hotelRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);

// Health Check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "HotelEase API Gateway is running",
    });
});

// Welcome Route
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Welcome to HotelEase API Gateway!",
    });
});

// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found",
    });
});

// Centralized Error Handler
app.use(errorHandler);

module.exports = app;
