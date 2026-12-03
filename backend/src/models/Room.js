const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Room = sequelize.define("Room", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },

    roomNumber: {
        type: DataTypes.STRING(20),
        allowNull: false,
    },

    roomType: {
        type: DataTypes.STRING(50),
        allowNull: false,
    },

    capacity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
        },
    },

    pricePerNight: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 0,
        },
    },

    status: {
        type: DataTypes.ENUM("active", "maintenance", "inactive"),
        defaultValue: "active",
        allowNull: false,
    },
});

module.exports = Room;