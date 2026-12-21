
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const adminRoutes = require("./routes/admin");
const authRoute = require("./routes/auth");
const roomRoute = require("./routes/room");
const bookingRoutes = require("./routes/bookings");
const reception = require("./routes/reception");
const analyticsRoutes = require("./routes/analytics");
const reviewRoutes = require("./routes/reviews");
const wishlistRoutes = require("./routes/wishlist");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Main route
app.get("/", (req, res) => {
  res.send("Ivory Crest API Running...");
});

// API Routes
app.use("/api/auth", authRoute);
app.use("/api/rooms", roomRoute);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reception", reception);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/wishlist", wishlistRoutes);

// Database Connection
connectDB(app);
