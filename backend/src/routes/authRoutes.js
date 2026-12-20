const express = require("express");
const router = express.Router();

const { register, login } = require("../controllers/authController");
const verifyToken = require("../middleware/authMiddleware");
const checkRole = require("../middleware/roleMiddleware");

router.post("/register", register);
router.post("/login", login);

// Protected route
router.get("/profile", verifyToken, (req, res) => {
    res.json({
        message: "You are authenticated",
        user: req.user
    });
});

// Admin route
router.get("/admin", verifyToken, checkRole("admin"), (req, res) => {
    res.json({
        message: "Welcome Admin"
    });
});

module.exports = router;