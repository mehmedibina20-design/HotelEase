
const express = require("express");
const router = express.Router();

const { Hotel } = require("../models");

// Validate ID
const isValidId = (id) => {
    return /^\d+$/.test(id) && Number(id) > 0;
};

// Handle database validation errors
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

// GET - Retrieve all hotels
router.get("/", async (req, res) => {
    try {
        const hotels = await Hotel.findAll();

        res.status(200).json({
            success: true,
            count: hotels.length,
            data: hotels,
        });
    } catch (error) {
        handleError(res, error, "Failed to retrieve hotels");
    }
});

// POST - Create a new hotel
router.post("/", async (req, res) => {
    try {
        const {
            name,
            description,
            address,
            city,
            country,
            starRating,
            contactEmail,
            phone,
        } = req.body;

        const requiredFields = {
            name,
            address,
            city,
            country,
            starRating,
        };

        for (const [field, value] of Object.entries(requiredFields)) {
            if (
                value === undefined ||
                value === null ||
                String(value).trim() === ""
            ) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required`,
                });
            }
        }

        if (!Number.isInteger(Number(starRating)) ||
            Number(starRating) < 1 ||
            Number(starRating) > 5) {
            return res.status(400).json({
                success: false,
                message: "Star rating must be an integer between 1 and 5",
            });
        }

        if (
            contactEmail &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid contact email",
            });
        }

        const hotel = await Hotel.create({
            name: name.trim(),
            description,
            address: address.trim(),
            city: city.trim(),
            country: country.trim(),
            starRating: Number(starRating),
            contactEmail,
            phone,
        });

        res.status(201).json({
            success: true,
            message: "Hotel created successfully",
            data: hotel,
        });
    } catch (error) {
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

        handleError(res, error, "Failed to create hotel");
    }
});

// GET - Retrieve a hotel by ID
router.get("/:id", async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid hotel ID",
            });
        }

        const hotel = await Hotel.findByPk(req.params.id);

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found",
            });
        }

        res.status(200).json({
            success: true,
            data: hotel,
        });
    } catch (error) {
        handleError(res, error, "Failed to retrieve hotel");
    }
});

// PUT - Update a hotel
router.put("/:id", async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid hotel ID",
            });
        }

        const hotel = await Hotel.findByPk(req.params.id);

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found",
            });
        }

        const allowedFields = [
            "name",
            "description",
            "address",
            "city",
            "country",
            "starRating",
            "contactEmail",
            "phone",
            "isActive",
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

        for (const field of ["name", "address", "city", "country"]) {
            if (
                Object.prototype.hasOwnProperty.call(updates, field) &&
                (updates[field] === null ||
                    String(updates[field]).trim() === "")
            ) {
                return res.status(400).json({
                    success: false,
                    message: `${field} cannot be empty`,
                });
            }

            if (typeof updates[field] === "string") {
                updates[field] = updates[field].trim();
            }
        }

        if (updates.starRating !== undefined) {
            if (
                !Number.isInteger(Number(updates.starRating)) ||
                Number(updates.starRating) < 1 ||
                Number(updates.starRating) > 5
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Star rating must be an integer between 1 and 5",
                });
            }

            updates.starRating = Number(updates.starRating);
        }

        if (
            updates.contactEmail &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.contactEmail)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid contact email",
            });
        }

        await hotel.update(updates);

        res.status(200).json({
            success: true,
            message: "Hotel updated successfully",
            data: hotel,
        });
    } catch (error) {
        handleError(res, error, "Failed to update hotel");
    }
});

// DELETE - Delete a hotel
router.delete("/:id", async (req, res) => {
    try {
        if (!isValidId(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid hotel ID",
            });
        }

        const hotel = await Hotel.findByPk(req.params.id);

        if (!hotel) {
            return res.status(404).json({
                success: false,
                message: "Hotel not found",
            });
        }

        await hotel.destroy();

        res.status(200).json({
            success: true,
            message: "Hotel deleted successfully",
        });
    } catch (error) {
        handleError(res, error, "Failed to delete hotel");
    }
});

module.exports = router;
