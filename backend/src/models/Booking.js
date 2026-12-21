
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Booking = sequelize.define("Booking", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },

    checkInDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },

    checkOutDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
        validate: {
            isAfterCheckIn(value) {
                if (value <= this.checkInDate) {
                    throw new Error("Check-out date must be after check-in date");
                }
            },
        },
    },

    guests: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
        },
    },

    status: {
        type: DataTypes.ENUM(
            "pending",
            "confirmed",
            "cancelled",
            "completed"
        ),
        defaultValue: "pending",
        allowNull: false,
    },

    idempotencyKey: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
    },
});

module.exports = Booking;
