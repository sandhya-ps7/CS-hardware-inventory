const router = require("express").Router();
const { protect, allow } = require("../middleware/auth");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

router.use(protect, allow("admin"));

// Saare users
router.get("/", asyncHandler(async (req, res) => {
  res.json(await User.find().sort("name"));
}));

// Naya user (HOD sirf technician ya faculty bana sakta hai)
router.post("/", asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!name || !email || !password)
    return res.status(400).json({ message: "name, email, password zaroori hain" });
  if (password.length < 6)
    return res.status(400).json({ message: "Password kam se kam 6 characters ka ho" });
  if (!["technician", "faculty"].includes(role))
    return res.status(400).json({ message: "Role technician ya faculty hona chahiye" });

  const u = await User.create({ name, email, password, role });
  res.status(201).json({ id: u._id, name: u.name, email: u.email, role: u.role });
}));

// Password reset
router.patch("/:id/password", asyncHandler(async (req, res) => {
  const { password } = req.body || {};
  if (!password || password.length < 6)
    return res.status(400).json({ message: "Password kam se kam 6 characters ka ho" });
  const u = await User.findById(req.params.id);
  if (!u) return res.status(404).json({ message: "User not found" });
  u.password = password; // pre-save hook hash karega
  await u.save();
  res.json({ message: "Password updated" });
}));

// Delete (khud ko ya admin ko nahi)
router.delete("/:id", asyncHandler(async (req, res) => {
  const u = await User.findById(req.params.id);
  if (!u) return res.status(404).json({ message: "User not found" });
  if (u.role === "admin" || String(u._id) === String(req.user._id))
    return res.status(400).json({ message: "Admin account delete nahi ho sakta" });
  await u.deleteOne();
  res.json({ message: "Deleted" });
}));

module.exports = router;