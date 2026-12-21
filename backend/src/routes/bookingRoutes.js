
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

const {
    createBooking,
    getMyBookings,
    cancelBooking,
    updateBookingStatus,
} = require("../controllers/bookingController");

// Get bookings of the logged-in user
router.get("/my-bookings", verifyToken, getMyBookings);

// Cancel a booking
router.patch("/:id/cancel", verifyToken, cancelBooking);

// Update booking status (Admin only)
router.patch("/:id/status", verifyToken, checkRole("admin"), updateBookingStatus);

// Create a new booking
router.post("/", verifyToken, createBooking);

module.exports = router;
