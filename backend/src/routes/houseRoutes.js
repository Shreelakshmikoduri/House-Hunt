const express = require("express");
const House = require("../models/House");
const { protect, authorize } = require("../middleware/authMiddleware");
const router = express.Router();

// Public: list + search + filter
router.get("/", async (req, res) => {
  try {
    const { location, minPrice, maxPrice, bedrooms } = req.query;

    const filter = { isAvailable: true };

    if (location) filter.location = { $regex: location, $options: "i" };
    if (minPrice) filter.price = { ...filter.price, $gte: Number(minPrice) };
    if (maxPrice) filter.price = { ...filter.price, $lte: Number(maxPrice) };
    if (bedrooms) filter.bedrooms = Number(bedrooms);

    const houses = await House.find(filter).populate("owner", "name email");
    res.json(houses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Public: house details
router.get("/:id", async (req, res) => {
  try {
    const house = await House.findById(req.params.id).populate("owner", "name email");
    if (!house) return res.status(404).json({ message: "House not found" });
    res.json(house);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Owner: create house
router.post("/", protect, authorize("owner", "admin"), async (req, res) => {
  try {
    const house = await House.create({ ...req.body, owner: req.user._id });
    res.status(201).json(house);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Owner: update own house
router.put("/:id", protect, authorize("owner", "admin"), async (req, res) => {
  try {
    const house = await House.findById(req.params.id);
    if (!house) return res.status(404).json({ message: "Not found" });

    if (req.user.role !== "admin" && String(house.owner) !== String(req.user._id))
      return res.status(403).json({ message: "Not your house" });

    Object.assign(house, req.body);
    await house.save();
    res.json(house);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



// Owner: delete
router.delete("/:id", protect, authorize("owner", "admin"), async (req, res) => {
  try {
    const house = await House.findById(req.params.id);
    if (!house) return res.status(404).json({ message: "Not found" });

    // Only admin or the owner who created the house may delete
    if (req.user.role === "owner" && String(house.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not your house" });
    }

    // Delete related bookings first (so no orphan bookings)
    await Booking.deleteMany({ house: house._id });

    // Then delete the house
    await house.deleteOne();

    res.json({ message: "House deleted and related bookings removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

