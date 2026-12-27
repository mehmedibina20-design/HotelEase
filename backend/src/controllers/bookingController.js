
const { Booking, Room, User, Hotel, OutboxEvent } = require("../models");
const { Op } = require("sequelize");
const sequelize = require("../config/database");

// Check if date is valid
const isValidDate = (date) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(date);

    return !isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date;
};

// Create a new booking
const createBooking = async (req, res) => {
    try {
        const { roomId, checkInDate, checkOutDate, guests } = req.body;
        const userId = req.user.id;
        const idempotencyKey = req.headers["idempotency-key"];

        if (!roomId || !checkInDate || !checkOutDate || guests === undefined) {
            return res.status(400).json({
                message: "All booking fields are required",
            });
        }

        if (!idempotencyKey || !idempotencyKey.trim()) {
            return res.status(400).json({
                message: "Idempotency-Key header is required",
            });
        }

        if (
            !isValidDate(checkInDate) ||
            !isValidDate(checkOutDate) ||
            checkOutDate <= checkInDate
        ) {
            return res.status(400).json({
                message: "Invalid booking dates",
            });
        }

        if (!Number.isInteger(guests) || guests < 1) {
            return res.status(400).json({
                message: "Invalid number of guests",
            });
        }

        const booking = await sequelize.transaction(async (transaction) => {

            // Lock the room while checking availability
            const room = await Room.findByPk(roomId, {
                transaction,
                lock: transaction.LOCK.UPDATE,
            });

            if (!room || room.status !== "active") {
                const error = new Error("Room not found or unavailable");
                error.statusCode = 404;
                throw error;
            }

            if (guests > room.capacity) {
                const error = new Error(
                    "Number of guests exceeds room capacity"
                );
                error.statusCode = 400;
                throw error;
            }

            // Check idempotency key
            const previousBooking = await Booking.findOne({
                where: { idempotencyKey },
                transaction,
            });

            if (previousBooking) {
                if (previousBooking.userId !== userId) {
                    const error = new Error("Idempotency key already used");
                    error.statusCode = 409;
                    throw error;
                }

                return {
                    existing: true,
                    booking: previousBooking,
                };
            }

            // Check room availability
            const existingBooking = await Booking.findOne({
                where: {
                    roomId,
                    status: {
                        [Op.in]: ["pending", "confirmed"],
                    },
                    checkInDate: {
                        [Op.lt]: checkOutDate,
                    },
                    checkOutDate: {
                        [Op.gt]: checkInDate,
                    },
                },
                transaction,
            });

            if (existingBooking) {
                const error = new Error(
                    "Room is already booked for these dates"
                );
                error.statusCode = 409;
                throw error;
            }

            // Create booking
            const newBooking = await Booking.create({
                userId,
                roomId,
                checkInDate,
                checkOutDate,
                guests,
                idempotencyKey,
            }, {
                transaction,
            });

            return {
                existing: false,
                booking: newBooking,
            };
        });

        if (booking.existing) {
            return res.status(200).json({
                message: "Booking already created",
                booking: booking.booking,
            });
        }

        return res.status(201).json({
            message: "Booking created successfully",
            booking: booking.booking,
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            message: error.message,
        });
    }
};

// Get bookings of the logged-in user
const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.findAll({
            where: {
                userId: req.user.id,
            },
            include: [
                {
                    model: Room,
                    attributes: ["id", "roomNumber", "roomType", "pricePerNight"],
                    include: [
                        {
                            model: Hotel,
                            attributes: ["id", "name", "city", "country"],
                        },
                    ],
                },
            ],
            order: [["createdAt", "DESC"]],
        });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings,
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message,
        });
    }
};

// Get all bookings (Admin only)
const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.findAll({
            include: [
                {
                    model: User,
                    attributes: ["id", "firstName", "lastName", "email"],
                },
                {
                    model: Room,
                    attributes: [
                        "id",
                        "roomNumber",
                        "roomType",
                        "pricePerNight",
                    ],
                    include: [
                        {
                            model: Hotel,
                            attributes: ["id", "name", "city", "country"],
                        },
                    ],
                },
            ],
            order: [["createdAt", "DESC"]],
        });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            data: bookings,
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message,
        });
    }
};

// Cancel a booking
const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findOne({
            where: {
                id: req.params.id,
                userId: req.user.id,
            },
        });

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found",
            });
        }

        if (booking.status === "cancelled") {
            return res.status(400).json({
                message: "Booking is already cancelled",
            });
        }

        if (booking.status === "completed") {
            return res.status(400).json({
                message: "Completed booking cannot be cancelled",
            });
        }

        booking.status = "cancelled";
        await booking.save();

        return res.status(200).json({
            message: "Booking cancelled successfully",
            booking,
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message,
        });
    }
};

// Update booking status (Admin only)
const updateBookingStatus = async (req, res) => {
    const transaction = await sequelize.transaction();

    try {
        const { status } = req.body;

        const allowedStatuses = [
            "pending",
            "confirmed",
            "cancelled",
            "completed",
        ];

        if (!allowedStatuses.includes(status)) {
            await transaction.rollback();

            return res.status(400).json({
                message: "Invalid booking status",
            });
        }

        const booking = await Booking.findByPk(req.params.id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!booking) {
            await transaction.rollback();

            return res.status(404).json({
                message: "Booking not found",
            });
        }

        const previousStatus = booking.status;

        booking.status = status;
        await booking.save({ transaction });

        if (previousStatus !== "confirmed" && status === "confirmed") {
            const user = await User.findByPk(booking.userId, {
                transaction,
            });

            if (!user) {
                throw new Error("Booking customer not found");
            }

            await OutboxEvent.create({
                eventType: "booking.confirmed",
                payload: {
                    bookingId: booking.id,
                    userId: user.id,
                    customerName: `${user.firstName} ${user.lastName}`,
                    customerEmail: user.email,
                    checkInDate: booking.checkInDate,
                    checkOutDate: booking.checkOutDate,
                    guests: booking.guests,
                },
                status: "pending",
            }, { transaction });
        }

        await transaction.commit();

        return res.status(200).json({
            message: "Booking status updated successfully",
            booking,
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        return res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    createBooking,
    getMyBookings,
    getAllBookings,
    cancelBooking,
    updateBookingStatus,
};
