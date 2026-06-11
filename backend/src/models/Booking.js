// backend/src/models/Booking.js
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    from: { type: String, enum: ["user", "owner", "system"], required: true },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  //{ _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    house: { type: mongoose.Schema.Types.ObjectId, ref: "House", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["booking", "inquiry"], default: "inquiry" },
    message: { type: String }, // original message from user (kept for backwards compat)
    messages: [messageSchema], // conversation (owner replies, user followups, system notes)
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    bookingDate: { type: Date },
    hiddenForUser: {
  type: Boolean,
  default: false,
},
hiddenForOwner: {
  type: Boolean,
  default: false,
},
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
