// backend/seed.js
require("dotenv").config();
const mongoose = require("mongoose");

const User = require("./src/models/User");
const House = require("./src/models/House");

const MONGO_URI = process.env.MONGO_URI;

const connect = async () => {
  await mongoose.connect(MONGO_URI);
};

const run = async () => {
  try {
    await connect();
    console.log("Connected to DB for seeding...");

    // Delete previous seeds (safe — matches only seed_ emails)
    await User.deleteMany({ email: /seed_/ });
    await House.deleteMany({ title: /Seed House/ });

    // Create users (PLAIN passwords — do NOT hash here; model will hash)
    const native = await User.create({
      name: "Seed Native",
      email: "seed_native@example.com",
      password: "NativePass123", // plain
      role: "native",
    });

    const owner = await User.create({
      name: "Seed Owner",
      email: "seed_owner@example.com",
      password: "OwnerPass123", // plain
      role: "owner",
    });

    const admin = await User.create({
      name: "Seed Admin",
      email: "seed_admin@example.com",
      password: "AdminPass123", // plain
      role: "admin",
    });

    console.log("\nCreated test users:");
    console.table([
      { role: "native", email: native.email, pass: "NativePass123" },
      { role: "owner", email: owner.email, pass: "OwnerPass123" },
      { role: "admin", email: admin.email, pass: "AdminPass123" },
    ]);

    // Create houses
    const house1 = await House.create({
      owner: owner._id,
      title: "Seed House 1 - Cozy 1BHK",
      location: "Pune",
      price: 12000,
      bedrooms: 1,
      description: "Cozy 1BHK near market - sample seed data",
      images: ["https://via.placeholder.com/400x300?text=House1"],
      isAvailable: true,
    });

    const house2 = await House.create({
      owner: owner._id,
      title: "Seed House 2 - Spacious 2BHK",
      location: "Mumbai",
      price: 25000,
      bedrooms: 2,
      description: "Spacious 2BHK - sample seed data",
      images: ["https://via.placeholder.com/400x300?text=House2"],
      isAvailable: true,
    });

    console.log("\nCreated houses:");
    console.table([{ title: house1.title }, { title: house2.title }]);

    console.log("\n✅ Seeding completed!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding error:", err);
    process.exit(1);
  }
};

run();
