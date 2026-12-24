
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const NotificationLog = sequelize.define("NotificationLog", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    eventId: {
        type: DataTypes.UUID,
        allowNull: false,
        unique: true,
    },
    bookingId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    recipientEmail: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM("pending", "sent", "failed"),
        defaultValue: "pending",
        allowNull: false,
    },
    attempts: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false,
    },
    lastError: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    sentAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
});

module.exports = NotificationLog;
