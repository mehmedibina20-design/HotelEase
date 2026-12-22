
const express = require("express");
const router = express.Router();

const {
    createPayment,
    getPaymentById,
    processPayment,
} = require("../controllers/paymentController");

router.post("/", createPayment);
router.get("/:id", getPaymentById);
router.post("/:id/process", processPayment);

module.exports = router;
