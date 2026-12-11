const router = require("express").Router();
const { protect } = require("../middleware/auth");
const Asset = require("../models/Asset");
const asyncHandler = require("../utils/asyncHandler");
const { assetPdf, inventoryExcel } = require("../utils/reports");

router.use(protect);

router.get("/inventory.xlsx", asyncHandler(async (req, res) => {
  await inventoryExcel(await Asset.find().populate("lab", "name"), res);
}));

router.get("/asset/:id", asyncHandler(async (req, res) => {
  const asset = await Asset.findById(req.params.id).populate("lab", "name");
  if (!asset) return res.status(404).json({ message: "Asset not found" });
  const components = await Asset.find({ parentAsset: asset._id });
  assetPdf(asset, components, res);
}));

module.exports = router;