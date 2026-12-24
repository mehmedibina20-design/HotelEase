
const { Payment, Booking, User, OutboxEvent } = require("../models");
const { randomUUID } = require("crypto");

// Create a payment for a booking
const createPayment = async (req, res) => {
    try {
        const { bookingId, amount } = req.body;

        if (!bookingId || !amount) {
            return res.status(400).json({
                message: "Booking ID and amount are required",
            });
        }

        if (Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
            return res.status(400).json({
                message: "Amount must be a valid positive number",
            });
        }

        const booking = await Booking.findByPk(bookingId);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found",
            });
        }

        if (booking.status !== "pending") {
            return res.status(400).json({
                message: "Only pending bookings can be paid",
            });
        }

        const existingPayment = await Payment.findOne({
            where: { bookingId },
        });

        if (existingPayment) {
            return res.status(409).json({
                message: "Payment already exists for this booking",
            });
        }

        const payment = await Payment.create({
            bookingId,
            amount,
            currency: "EUR",
            status: "pending",
        });

        return res.status(201).json({
            message: "Payment created successfully",
            payment,
        });

    } catch (error) {
        return res.status(500).json({
            message: "Error creating payment",
            error: error.message,
        });
    }
};

// Get payment by ID
const getPaymentById = async (req, res) => {
    try {
        const payment = await Payment.findByPk(req.params.id);

        if (!payment) {
            return res.status(404).json({
                message: "Payment not found",
            });
        }

        return res.status(200).json(payment);

    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving payment",
            error: error.message,
        });
    }
};

// Process payment
const processPayment = async (req, res) => {
    const transaction = await Payment.sequelize.transaction();

    try {
        const { result } = req.body;

        if (!["successful", "failed"].includes(result)) {
            await transaction.rollback();

            return res.status(400).json({
                message: "Result must be successful or failed",
            });
        }

        const payment = await Payment.findByPk(req.params.id, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!payment) {
            await transaction.rollback();

            return res.status(404).json({
                message: "Payment not found",
            });
        }

        if (payment.status !== "pending") {
            await transaction.rollback();

            return res.status(400).json({
                message: "Payment has already been processed",
            });
        }

        const booking = await Booking.findByPk(payment.bookingId, {
            transaction,
            lock: transaction.LOCK.UPDATE,
        });

        if (!booking || booking.status !== "pending") {
            await transaction.rollback();

            return res.status(400).json({
                message: "Booking is not available for payment",
            });
        }

        payment.status = result;
        payment.transactionId = randomUUID();

        booking.status = result === "successful"
            ? "confirmed"
            : "cancelled";

        await payment.save({ transaction });
        await booking.save({ transaction });

        // Create an Outbox event when payment is successful
        if (result === "successful") {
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
            message: result === "successful"
                ? "Payment processed successfully"
                : "Payment failed and booking was cancelled",
            payment,
            booking,
        });

    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }

        return res.status(500).json({
            message: "Error processing payment",
            error: error.message,
        });
    }
};

module.exports = {
    createPayment,
    getPaymentById,
    processPayment,
};