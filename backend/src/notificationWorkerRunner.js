
require("dotenv").config();

const sequelize = require("./config/database");
require("./models");

const {
    startNotificationWorker,
} = require("./workers/notificationWorker");

const startWorker = async () => {
    try {
        await sequelize.authenticate();

        console.log("Notification Worker: Database connected successfully.");

        await sequelize.sync();

        console.log("Notification Worker: Database synchronized.");

        await startNotificationWorker();

    } catch (error) {
        console.error("Unable to start Notification Worker:", error.message);
        process.exit(1);
    }
};

startWorker();
