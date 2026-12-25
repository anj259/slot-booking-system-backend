require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

const allowedOrigin = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.replace(/\/+$/, "")
    : "*";

app.use(cors({
    origin: allowedOrigin
}));

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "Slot Booking API is running"
    });
});

app.use("/api/services", require("./routes/serviceRoutes"));
app.use("/api/slots", require("./routes/slotRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});