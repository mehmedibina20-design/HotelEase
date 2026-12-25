
const app = require("./gateway/app");
const sequelize = require("./config/database");
require("./models");

const { connectRabbitMQ } = require("./config/rabbitmq");
const { publishPendingEvents } = require("./services/outboxPublisher");

const PORT = process.env.PORT || 3000;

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
            console.log(`HotelEase API Gateway running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Unable to start server:", error.message);
        process.exit(1);
    }
};

startServer();
