
const express = require("express");
const router = express.Router();

console.log("BOOKING ROUTES LOADED");

const verifyToken = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

const {
    createBooking,
    getMyBookings,
    getAllBookings,
    cancelBooking,
    updateBookingStatus,
} = require("../controllers/bookingController");

// Test booking route
router.get("/test", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Booking route works!",
    });
});

// Get bookings of the logged-in user
router.get("/my-bookings", verifyToken, getMyBookings);

// Get all bookings (Admin only)
router.get("/all", verifyToken, checkRole("admin"), getAllBookings);

// Cancel a booking
router.patch("/:id/cancel", verifyToken, cancelBooking);

// Update booking status (Admin only)
router.patch("/:id/status", verifyToken, checkRole("admin"), updateBookingStatus);

// Create a new booking
router.post("/", verifyToken, createBooking);

module.exports = router;
