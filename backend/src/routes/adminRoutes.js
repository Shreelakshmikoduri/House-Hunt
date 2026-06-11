const express = require("express");
const { protect, authorize } = require("../middleware/authMiddleware");
const User = require("../models/User");
const House = require("../models/House");
const Booking = require("../models/Booking");

const router = express.Router();

router.use(protect, authorize("admin"));

// List users
router.get("/users", async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

// List houses
router.get("/houses", async (req, res) => {
  const houses = await House.find().populate("owner", "name email");
  res.json(houses);
});

// List bookings
router.get("/bookings", async (req, res) => {
  const bookings = await Booking.find()
    .populate("house", "title")
    .populate("user", "name")
    .populate("owner", "name");
  res.json(bookings);
});

module.exports = router;
