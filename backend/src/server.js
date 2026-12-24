
const express = require("express");
const sequelize = require("./config/database");
require("./models");

const hotelRoutes = require("./routes/hotelRoutes");
const roomRoutes = require("./routes/roomRoutes");
const authRoutes = require("./routes/authRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const { connectRabbitMQ } = require("./config/rabbitmq");
const { publishPendingEvents } = require("./services/outboxPublisher");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/hotels", hotelRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);

app.get("/", (req, res) => {
    res.send("Welcome to HotelEase API!");
});

const startServer = async () => {
    try {
        await sequelize.authenticate();

        console.log("Database connection established successfully.");

        await sequelize.sync();

        console.log("Database tables synchronized successfully.");

        await connectRabbitMQ();

        console.log("Starting Outbox Publisher...");

        await publishPendingEvents();

        setInterval(publishPendingEvents, 5000);

        app.listen(PORT, () => {
            console.log(`HotelEase server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Unable to start server:", error.message);
        process.exit(1);
    }
};

startServer();
