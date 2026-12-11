const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.protect = async (req, res, next) => {
 console.log("AUTH HEADER:", JSON.stringify(req.headers.authorization));
  console.log("AUTH HEADER:", req.headers.authorization);   // <- ye line
  
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return res.status(401).json({ message: "Not authorized" });
  try {
    const { id } = jwt.verify(header.split(" ")[1], process.env.JWT_SECRET);
    req.user = await User.findById(id);
    if (!req.user) return res.status(401).json({ message: "User not found" });
    next();
   } catch (e) {
  console.log("JWT error:", e.message);
  res.status(401).json({ message: "Invalid token" });
}
};

exports.allow = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: "Forbidden" });