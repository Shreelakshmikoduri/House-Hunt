const express = require("express");
const Booking = require("../models/Booking");
const House = require("../models/House");
const { protect, authorize } = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const { houseId, type, message, bookingDate } = req.body;
    const house = await House.findById(houseId).populate("owner");
    if (!house) return res.status(404).json({ message: "House not found" });

    // 🔒 Prevent owner from interacting with their own houses
    if (String(house.owner._id) === String(req.user._id)) {
      return res.status(400).json({
        message: "Owners cannot book or inquire on their own houses"
      });
    }

    const booking = await Booking.create({
      house: house._id,
      user: req.user._id,
      owner: house.owner._id,
      type,
      message,
      bookingDate,
      messages: message ? [{ from: "user", text: message }] : [],
    });

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// Owner: see bookings for their houses
router.get("/owner", protect, authorize("owner", "admin"), async (req, res) => {
  try {
    const filter =
  req.user.role === "owner"
    ? {
        owner: req.user._id,
        hiddenForOwner: false,
      }
    : {};
    const bookings = await Booking.find(filter)
      .populate("house", "title location")
      .populate("user", "name email");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// User: see own bookings
router.get("/me", protect, async (req, res) => {
  try {
    const bookings = await Booking.find({
  user: req.user._id,
  hiddenForUser: false,
})
      .populate("house", "title location price bedrooms")
      .populate("owner", "name email") // include owner info
      .populate("user", "name email");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// Replace the existing PUT /:id/status handler with this (or update it)
router.put("/:id/status", protect, authorize("owner", "admin"), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("owner user house");
    if (!booking) return res.status(404).json({ message: "Not found" });

    // Only owner of house (or admin) can change status
    if (req.user.role === "owner" && String(booking.owner._id) !== String(req.user._id))
      return res.status(403).json({ message: "Not your booking" });

    const { status } = req.body;
    if (!["pending", "accepted", "rejected"].includes(status))
      return res.status(400).json({ message: "Invalid status" });

    booking.status = status;

    // add system message for status change
    booking.messages.push({
      from: "system",
      text: `Booking has been ${status} by ${req.user.name || req.user.email}`,
      createdAt: new Date(),
    });

    await booking.save();

    // return populated booking
    const populated = await Booking.findById(booking._id).populate("house", "title location price bedrooms").populate("user", "name email").populate("owner", "name email");

    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// NEW: DELETE /api/bookings/:id  -> allow user (who created it), owner of house, or admin to delete
router.delete("/:id", protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking)
      return res.status(404).json({ message: "Booking not found" });

    // User removing
    if (String(booking.user) === String(req.user._id)) {
      booking.hiddenForUser = true;
    }

    // Owner removing
    if (String(booking.owner) === String(req.user._id)) {
      booking.hiddenForOwner = true;
    }

    // Both removed -> delete permanently
    if (
      booking.hiddenForUser &&
      booking.hiddenForOwner
    ) {
      await Booking.findByIdAndDelete(booking._id);

      return res.json({
        message: "Booking permanently deleted",
      });
    }

    await booking.save();

    res.json({
      message: "Booking removed for current user",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
});



// Owner: reply to a booking/inquiry
router.post("/:id/reply", protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("user owner house");
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const requesterId = String(req.user._id);
    const isUser = String(booking.user._id) === requesterId;
    const isOwner = String(booking.owner._id) === requesterId;
    const isAdmin = req.user.role === "admin";

    if (!(isUser || isOwner || isAdmin)) {
      return res.status(403).json({ message: "Not authorized to reply on this booking" });
    }

    const text = (req.body.text || "").trim();
    if (!text) return res.status(400).json({ message: "Text is required" });

    const from = isOwner ? "owner" : isUser ? "user" : "system";

    booking.messages = booking.messages || [];
    booking.messages.push({ from, text, createdAt: new Date() });

    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate("house", "title location price bedrooms")
      .populate("user", "name email")
      .populate("owner", "name email");

    res.json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;