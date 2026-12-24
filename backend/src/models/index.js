
const User = require("./User");
const Hotel = require("./Hotel");
const Room = require("./Room");
const Booking = require("./Booking");
const Payment = require("./Payment");
const OutboxEvent = require("./OutboxEvent");
const NotificationLog = require("./NotificationLog");

// One Hotel has many Rooms
Hotel.hasMany(Room, {
    foreignKey: {
        name: "hotelId",
        allowNull: false,
    },
    onDelete: "CASCADE",
});

// Each Room belongs to one Hotel
Room.belongsTo(Hotel, {
    foreignKey: {
        name: "hotelId",
        allowNull: false,
    },
});

// One User has many Bookings
User.hasMany(Booking, {
    foreignKey: {
        name: "userId",
        allowNull: false,
    },
    onDelete: "CASCADE",
});

// Each Booking belongs to one User
Booking.belongsTo(User, {
    foreignKey: {
        name: "userId",
        allowNull: false,
    },
});

// One Room has many Bookings
Room.hasMany(Booking, {
    foreignKey: {
        name: "roomId",
        allowNull: false,
    },
    onDelete: "CASCADE",
});

// Each Booking belongs to one Room
Booking.belongsTo(Room, {
    foreignKey: {
        name: "roomId",
        allowNull: false,
    },
});

// One Booking has one Payment
Booking.hasOne(Payment, {
    foreignKey: {
        name: "bookingId",
        allowNull: false,
    },
    onDelete: "CASCADE",
});

// Each Payment belongs to one Booking
Payment.belongsTo(Booking, {
    foreignKey: {
        name: "bookingId",
        allowNull: false,
    },
});

module.exports = {
    User,
    Hotel,
    Room,
    Booking,
    Payment,
    OutboxEvent,
     NotificationLog,
};
