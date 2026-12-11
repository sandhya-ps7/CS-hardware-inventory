const router = require("express").Router();
const { protect, allow } = require("../middleware/auth");
const Lab = require("../models/Lab");
const asyncHandler = require("../utils/asyncHandler");

router.get("/", protect, asyncHandler(async (req, res) => res.json(await Lab.find().sort("name"))));
router.post("/", protect, allow("admin"), asyncHandler(async (req, res) => res.status(201).json(await Lab.create(req.body))));

module.exports = router;