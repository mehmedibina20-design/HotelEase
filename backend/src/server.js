const express = require("express");

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Welcome to HotelEase API!");
});

app.listen(PORT, () => {
    console.log(`HotelEase server running on port ${PORT}`);
});