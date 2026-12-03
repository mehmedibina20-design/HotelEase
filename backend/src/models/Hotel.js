const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Hotel = sequelize.define("Hotel", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },

    name: {
        type: DataTypes.STRING(150),
        allowNull: false,
    },

    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },

    address: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },

    city: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },

    country: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },

    starRating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1,
            max: 5,
        },
    },

    contactEmail: {
        type: DataTypes.STRING(150),
        allowNull: true,
    },

    phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
    },

    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    },
});

module.exports = Hotel;