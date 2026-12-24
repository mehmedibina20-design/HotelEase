
const amqp = require("amqplib");
const nodemailer = require("nodemailer");
const { NotificationLog } = require("../models");

const QUEUE_NAME = "booking.confirmed";
const RETRY_QUEUE = "booking.confirmed.retry";
const DLQ_QUEUE = "booking.confirmed.dlq";

const MAX_RETRIES = 3;

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: Number(process.env.SMTP_PORT || 465) === 465,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.RESEND_API_KEY,
    },
});

const sendBookingConfirmation = async (booking) => {
    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: booking.customerEmail,
        subject: "HotelEase - Booking Confirmation",
        html: `
            <h2>Booking Confirmed!</h2>
            <p>Hello ${booking.customerName},</p>
            <p>Your hotel reservation has been successfully confirmed.</p>

            <h3>Booking Details</h3>
            <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
            <p><strong>Check-in:</strong> ${booking.checkInDate}</p>
            <p><strong>Check-out:</strong> ${booking.checkOutDate}</p>
            <p><strong>Guests:</strong> ${booking.guests}</p>

            <p>Thank you for choosing HotelEase!</p>
        `,
    };

    return transporter.sendMail(mailOptions);
};

const publishToQueue = async (channel, queueName, message, retryCount) => {
    channel.sendToQueue(queueName, message.content, {
        persistent: true,
        contentType: "application/json",
        messageId: message.properties.messageId,
        headers: {
            ...message.properties.headers,
            "x-retry-count": retryCount,
        },
    });

    await channel.waitForConfirms();
};

const startNotificationWorker = async () => {
    const connection = await amqp.connect(
        process.env.RABBITMQ_URL || "amqp://guest:guest@localhost:5672"
    );

    const channel = await connection.createConfirmChannel();

    await channel.assertQueue(QUEUE_NAME, {
        durable: true,
    });

    await channel.assertQueue(RETRY_QUEUE, {
        durable: true,
        arguments: {
            "x-message-ttl": 10000,
            "x-dead-letter-exchange": "",
            "x-dead-letter-routing-key": QUEUE_NAME,
        },
    });

    await channel.assertQueue(DLQ_QUEUE, {
        durable: true,
    });

    channel.prefetch(1);

    console.log("Notification Worker started.");
    console.log(`Waiting for messages in ${QUEUE_NAME}...`);

    channel.consume(QUEUE_NAME, async (message) => {
        if (!message) {
            return;
        }

        let booking;
        let notification;

        try {
            booking = JSON.parse(message.content.toString());

            if (
                !booking.eventId ||
                !booking.customerEmail ||
                !booking.customerName ||
                !booking.bookingId
            ) {
                throw new Error("Invalid booking notification message");
            }

            notification = await NotificationLog.findOne({
                where: {
                    eventId: booking.eventId,
                },
            });

            // Ignore events that were already successfully processed
            if (notification && notification.status === "sent") {
                console.log(
                    `Duplicate event ignored: ${booking.eventId}`
                );

                channel.ack(message);
                return;
            }

            // Create or update the notification record
            if (!notification) {
                notification = await NotificationLog.create({
                    eventId: booking.eventId,
                    bookingId: booking.bookingId,
                    recipientEmail: booking.customerEmail,
                    status: "pending",
                    attempts: 0,
                });
            }

            notification.status = "pending";
            notification.attempts += 1;
            notification.lastError = null;

            await notification.save();

            // Send confirmation email
            await sendBookingConfirmation(booking);

            notification.status = "sent";
            notification.sentAt = new Date();
            notification.lastError = null;

            await notification.save();

            console.log(
                `Confirmation email sent for booking ${booking.bookingId}`
            );

            channel.ack(message);

        } catch (error) {
            console.error("Notification Worker error:", error.message);

            const headers = message.properties.headers || {};
            const retryCount = Number(headers["x-retry-count"] || 0) + 1;

            try {
                if (notification) {
                    notification.status = "failed";
                    notification.lastError = error.message;
                    await notification.save();
                }

                if (retryCount <= MAX_RETRIES) {
                    await publishToQueue(
                        channel,
                        RETRY_QUEUE,
                        message,
                        retryCount
                    );

                    console.log(
                        `Retry ${retryCount}/${MAX_RETRIES} scheduled for event ${booking?.eventId || "unknown"}`
                    );
                } else {
                    await publishToQueue(
                        channel,
                        DLQ_QUEUE,
                        message,
                        retryCount
                    );

                    console.error(
                        `Event moved to Dead Letter Queue: ${booking?.eventId || "unknown"}`
                    );
                }

                // Acknowledge only after successful publishing
                channel.ack(message);

            } catch (publishError) {
                console.error(
                    "Failed to forward message:",
                    publishError.message
                );

                // Keep original message in RabbitMQ for redelivery
                channel.nack(message, false, true);
            }
        }
    });

    connection.on("error", (error) => {
        console.error("RabbitMQ connection error:", error.message);
    });
};

module.exports = {
    startNotificationWorker,
};
