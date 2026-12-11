const Asset = require("../models/Asset");
const asyncHandler = require("../utils/asyncHandler");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

exports.getAssets = asyncHandler(async (req, res) => {
  const { type, status, lab, q, page = 1, limit = 10 } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (status) filter.status = status;
  if (lab) filter.lab = lab;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ assetTag: rx }, { brand: rx }, { model: rx }, { serialNo: rx }];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [data, total] = await Promise.all([
    Asset.find(filter).populate("lab", "name roomNo").populate("parentAsset", "assetTag type")
      .sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Asset.countDocuments(filter),
  ]);
  res.json({ data, total, page: Number(page), pages: Math.ceil(total / limit) });
});

exports.getAsset = asyncHandler(async (req, res) => {
  const asset = await Asset.findById(req.params.id).populate("lab").populate("parentAsset", "assetTag type");
  if (!asset) return res.status(404).json({ message: "Asset not found" });
  const components = await Asset.find({ parentAsset: asset._id });
  res.json({ asset, components });
});

exports.createAsset = asyncHandler(async (req, res) => {
  const asset = await Asset.create(req.body);
  res.status(201).json(asset);
});

exports.updateAsset = asyncHandler(async (req, res) => {
  const asset = await Asset.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!asset) return res.status(404).json({ message: "Asset not found" });
  res.json(asset);
});

exports.deleteAsset = asyncHandler(async (req, res) => {
  const asset = await Asset.findByIdAndDelete(req.params.id);
  if (!asset) return res.status(404).json({ message: "Asset not found" });
  await Asset.updateMany({ parentAsset: asset._id }, { parentAsset: null }); // components ko PC se unlink
  res.json({ message: "Deleted" });
});