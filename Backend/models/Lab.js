const mongoose = require("mongoose");

const labSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true }, // e.g. "Lab 1", "Networking Lab"
    roomNo: { type: String, trim: true },                             // e.g. "CS-204"
    capacity: { type: Number, default: 0 },                           // optional: number of seats
    incharge: { type: String, trim: true },                           // optional: lab incharge name
  },
  { timestamps: true }
);

module.exports = mongoose.model("Lab", labSchema);