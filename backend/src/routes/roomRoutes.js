
const express = require("express");
const router = express.Router();

const { Op } = require("sequelize");
const { Room, Hotel } = require("../models");

const verifyToken = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

const validStatuses = ["active", "maintenance", "inactive"];

// Validate ID
const isValidId = (id) => {
    return /^\d+$/.test(id) && Number(id) > 0;
};

// Handle errors
const handleError = (res, error, defaultMessage) => {
    console.error(defaultMessage, error);

    if (
        error.name === "SequelizeValidationError" ||
        error.name === "SequelizeUniqueConstraintError"
    ) {
        return res.status(400).json({
            success: false,
            message: error.errors
                ? error.errors.map((item) => item.message)
                : error.message,
        });
    }

    return res.status(500).json({
        success: false,
        message: defaultMessage,
    });
};

// Validate room data
const validateRoomData = (data, isUpdate = false) => {
    const requiredFields = [
        "hotelId",
        "roomNumber",
        "roomType",
        "capacity",
        "pricePerNight",
    ];

    if (!isUpdate) {
        for (const field of requiredFields) {
            if (
                data[field] === undefined ||
                data[field] === null ||
                String(data[field]).trim() === ""
            ) {
                return `${field} is required`;
            }
        }
    }

    if (
        data.roomNumber !== undefined &&
        (typeof data.roomNumber !== "string" ||
            data.roomNumber.trim() === "")
    ) {
        return "Room number cannot be empty";
    }

    if (
        data.roomType !== undefined &&
        (typeof data.roomType !== "string" ||
            data.roomType.trim() === "")
    ) {
        return "Room type cannot be empty";
    }

    if (
        data.capacity !== undefined &&
        (!Number.isInteger(Number(data.capacity)) ||
            Number(data.capacity) < 1)
    ) {
        return "Capacity must be a positive integer";
    }

    if (
        data.pricePerNight !== undefined &&
        (data.pricePerNight === "" ||
            !Number.isFinite(Number(data.pricePerNight)) ||
            Number(data.pricePerNight) < 0)
    ) {
        return "Price per night must be a valid non-negative number";
    }

    if (
        data.hotelId !== undefined &&
        !isValidId(String(data.hotelId))
    ) {
        return "Invalid hotel ID";
    }

    if (
        data.status !== undefined &&
        !validStatuses.includes(data.status)
    ) {
        return "Status must be active, maintenance, or inactive";
    }

    return null;
};

// GET - Retrieve all rooms (Public)
router.get("/", async (req, res) => {
    try {
        const rooms = await Room.findAll({
            include: {
                model: Hotel,
                attributes: ["id", "name", "city", "country"],
            },
        });

        res.status(200).json({
            success: true,
            count: rooms.length,
            data: rooms,
        });
    } catch (error) {
        handleError(res, error, "Failed to retrieve rooms");
    }
});

// POST - Create a new room (Admin only)
router.post("/", verifyToken, checkRole("admin"), async (req, res) => {
    try {
        const {
            hotelId,
            roomNumber,
            roomType,
            capacity,
            pricePerNight,
            status,
        } = req.body;

        const validationError = validateRoomData(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError,
            });
        }

        const hotel = await Hotel.findByPk(hotelId);

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found",
            });
        }

        const existingRoom = await Room.findOne({
            where: {
                hotelId,
                roomNumber: roomNumber.trim(),
            },
        });

        if (existingRoom) {
            return res.status(409).json({
                success: false,
                message: "This room number already exists in this hotel",
            });
        }

        const room = await Room.create({
            hotelId,
            roomNumber: roomNumber.trim(),
            roomType: roomType.trim(),
            capacity: Number(capacity),
            pricePerNight: Number(pricePerNight),
            status,
        });

        res.status(201).json({
            success: true,
            message: "Room created successfully",
            data: room,
        });
    } catch (error) {
        handleError(res, error, "Failed to create room");
    }
});

// GET - Retrieve a room by ID (Public)
router.get("/:id", async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid room ID",
            });
        }

        const room = await Room.findByPk(req.params.id, {
            include: {
                model: Hotel,
                attributes: ["id", "name", "city", "country"],
            },
        });

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Room not found",
            });
        }

        res.status(200).json({
            success: true,
            data: room,
        });
    } catch (error) {
        handleError(res, error, "Failed to retrieve room");
    }
});

// PUT - Update a room (Admin only)
router.put("/:id", verifyToken, checkRole("admin"), async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid room ID",
            });
        }

        const room = await Room.findByPk(req.params.id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Room not found",
            });
        }

        const allowedFields = [
            "hotelId",
            "roomNumber",
            "roomType",
            "capacity",
            "pricePerNight",
            "status",
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update",
            });
        }

        const validationError = validateRoomData(updates, true);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError,
            });
        }

        if (updates.hotelId !== undefined) {
            const hotel = await Hotel.findByPk(updates.hotelId);

            if (!hotel) {
                return res.status(404).json({
                    success: false,
                    message: "Hotel not found",
                });
            }
        }

        if (updates.roomNumber !== undefined) {
            updates.roomNumber = updates.roomNumber.trim();
        }

        if (updates.roomType !== undefined) {
            updates.roomType = updates.roomType.trim();
        }

        if (updates.capacity !== undefined) {
            updates.capacity = Number(updates.capacity);
        }

        if (updates.pricePerNight !== undefined) {
            updates.pricePerNight = Number(updates.pricePerNight);
        }

        const targetHotelId = updates.hotelId ?? room.hotelId;
        const targetRoomNumber = updates.roomNumber ?? room.roomNumber;

        const existingRoom = await Room.findOne({
            where: {
                hotelId: targetHotelId,
                roomNumber: targetRoomNumber,
                id: {
                    [Op.ne]: room.id,
                },
            },
        });

        if (existingRoom) {
            return res.status(409).json({
                success: false,
                message: "This room number already exists in this hotel",
            });
        }

        await room.update(updates);

        res.status(200).json({
            success: true,
            message: "Room updated successfully",
            data: room,
        });
    } catch (error) {
        handleError(res, error, "Failed to update room");
    }
});

// DELETE - Delete a room (Admin only)
router.delete("/:id", verifyToken, checkRole("admin"), async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid room ID",
            });
        }

        const room = await Room.findByPk(req.params.id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Room not found",
            });
        }

        await room.destroy();

        res.status(200).json({
            success: true,
            message: "Room deleted successfully",
        });
    } catch (error) {
        handleError(res, error, "Failed to delete room");
    }
});

module.exports = router;
