
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Payment = sequelize.define("Payment", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    bookingId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        unique: true,
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    currency: {
        type: DataTypes.STRING(3),
        defaultValue: "EUR",
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM("pending", "successful", "failed"),
        defaultValue: "pending",
        allowNull: false,
    },
    transactionId: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
    },
});

module.exports = Payment;
