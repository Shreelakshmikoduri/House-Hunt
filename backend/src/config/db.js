const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ Mongo error:", err.message);
    process.exit(1);
  }
};
console.log("Connected Database:", mongoose.connection.name);
console.log("Mongo URI:", process.env.MONGO_URI);

module.exports = connectDB;
