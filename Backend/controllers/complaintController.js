const Complaint = require("../models/Complaint");
const Asset = require("../models/Asset");
const asyncHandler = require("../utils/asyncHandler");

// Public: koi bhi complaint daal sake (login nahi)
exports.createComplaint = asyncHandler(async (req, res) => {
  const { assetTag, name, contact, description, priority } = req.body;
  const asset = await Asset.findOne({ assetTag: String(assetTag || "").toUpperCase() });
  if (!asset) return res.status(404).json({ message: "Asset tag not found" });

  const complaint = await Complaint.create({
    asset: asset._id,
    submittedBy: { name, contact },
    description,
    priority,
  });
  res.status(201).json({ message: "Complaint submitted", id: complaint._id });
});

exports.getComplaints = asyncHandler(async (req, res) => {
  const { status, priority } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  const data = await Complaint.find(filter)
    .populate("asset", "assetTag type brand model")
    .populate("assignedTo", "name")
    .sort({ createdAt: -1 });
  res.json(data);
});

exports.updateComplaint = asyncHandler(async (req, res) => {
  const { status, assignedTo, resolutionNote } = req.body;
  const update = { status, assignedTo, resolutionNote };
  Object.keys(update).forEach((k) => update[k] === undefined && delete update[k]);
  if (status === "Resolved") update.resolvedAt = new Date();

  const complaint = await Complaint.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
  if (!complaint) return res.status(404).json({ message: "Complaint not found" });

  if (status === "In Progress") await Asset.findByIdAndUpdate(complaint.asset, { status: "Under Repair" });
  if (status === "Resolved") await Asset.findByIdAndUpdate(complaint.asset, { status: "Working" });

  res.json(complaint);
});
exports.getAssetComplaints = asyncHandler(async (req, res) => {
  const data = await Complaint.find({ asset: req.params.assetId }).sort({ createdAt: -1 });
  res.json(data);
});