
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const OutboxEvent = sequelize.define("OutboxEvent", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },

    eventId: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        unique: true,
    },

    eventType: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },

    payload: {
        type: DataTypes.JSONB,
        allowNull: false,
    },

    status: {
        type: DataTypes.ENUM("pending", "processing", "published"),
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

    publishedAt: {
        type: DataTypes.DATE,
        allowNull: true,
    },
});

module.exports = OutboxEvent;
