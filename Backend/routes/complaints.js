const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const { protect, allow } = require("../middleware/auth");
const c = require("../controllers/complaintController");

const publicLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }); // spam rokne ke liye

router.post("/", publicLimiter, c.createComplaint); // public
router.get("/", protect, allow("admin", "technician", "faculty"), c.getComplaints);
router.get("/asset/:assetId", protect, allow("admin", "technician", "faculty"), c.getAssetComplaints);
router.patch("/:id", protect, allow("admin", "technician"), c.updateComplaint);

module.exports = router;