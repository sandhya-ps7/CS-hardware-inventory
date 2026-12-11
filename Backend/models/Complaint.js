const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
  {
    asset: { type: mongoose.Schema.Types.ObjectId, ref: "Asset", required: true },
    submittedBy: {
      name: { type: String, required: true },
      contact: { type: String, required: true }, // roll no ya email
    },
    description: { type: String, required: true, maxlength: 1000 },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    status: { type: String, enum: ["Open", "In Progress", "Resolved"], default: "Open" },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    resolutionNote: String,
    resolvedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Complaint", complaintSchema);