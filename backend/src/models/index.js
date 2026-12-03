const User = require("./User");
const Hotel = require("./Hotel");
const Room = require("./Room");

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

module.exports = {
    User,
    Hotel,
    Room,
};