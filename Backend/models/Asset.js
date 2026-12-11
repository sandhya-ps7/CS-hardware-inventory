const mongoose = require("mongoose");

const assetSchema = new mongoose.Schema(
  {
    assetTag: { type: String, required: true, unique: true, uppercase: true, trim: true }, // e.g. CS-PC-001
    type: {
      type: String,
      required: true,
      enum: ["PC", "Monitor", "Keyboard", "Mouse", "RAM", "HDD", "SSD", "Projector",
             "Switch", "Router", "Printer", "UPS", "Other"],
    },
    brand: String,
    model: String,
    serialNo: { type: String, unique: true, sparse: true },
    specs: {
      cpu: String,
      ram: String,
      storage: String,
      os: String,
    },
    purchaseDate: Date,
    warrantyExpiry: Date,
    cost: Number,
    lab: { type: mongoose.Schema.Types.ObjectId, ref: "Lab" },
    status: {
      type: String,
      enum: ["Working", "Faulty", "Under Repair", "Retired"],
      default: "Working",
    },
    parentAsset: { type: mongoose.Schema.Types.ObjectId, ref: "Asset", default: null }, // component -> PC
    remarks: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Asset", assetSchema);