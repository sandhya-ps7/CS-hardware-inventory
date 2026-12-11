const router = require("express").Router();
const { protect } = require("../middleware/auth");
const Asset = require("../models/Asset");
const Complaint = require("../models/Complaint");
const asyncHandler = require("../utils/asyncHandler");

router.get("/summary", protect, asyncHandler(async (req, res) => {
  const [total, byStatus, byType, byLab, openComplaints] = await Promise.all([
    Asset.countDocuments(),
    Asset.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Asset.aggregate([{ $group: { _id: "$type", count: { $sum: 1 } } }]),
    Asset.aggregate([
      { $group: { _id: "$lab", count: { $sum: 1 } } },
      { $lookup: { from: "labs", localField: "_id", foreignField: "_id", as: "lab" } },
      { $project: { count: 1, name: { $ifNull: [{ $arrayElemAt: ["$lab.name", 0] }, "Unassigned"] } } },
    ]),
    Complaint.countDocuments({ status: { $ne: "Resolved" } }),
  ]);
  res.json({ total, byStatus, byType, byLab, openComplaints });
}));

module.exports = router;