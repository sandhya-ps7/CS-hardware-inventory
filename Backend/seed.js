require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Lab = require("./models/Lab");
const Asset = require("./models/Asset");
const Complaint = require("./models/Complaint");

const pad = (n, w = 3) => String(n).padStart(w, "0");
const pick = (arr, i) => arr[i % arr.length];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // ---- Users ----
  await User.deleteMany({});
  await User.create({ name: "HOD CS", email: "admin@cs.edu", password: "Admin@123", role: "admin" });
  await User.create({ name: "Lab Technician", email: "tech@cs.edu", password: "Tech@123", role: "technician" });
  await User.create({ name: "Faculty CS", email: "faculty@cs.edu", password: "Faculty@123", role: "faculty" });
  console.log("Users created: admin@cs.edu / Admin@123, tech@cs.edu / Tech@123");

  // ---- Labs ----
  await Lab.deleteMany({});
  const labs = await Lab.insertMany([
    { name: "Lab 1", roomNo: "CS-101", capacity: 30, incharge: "Mr. Sharma" },
    { name: "Lab 2", roomNo: "CS-102", capacity: 30, incharge: "Ms. Verma" },
    { name: "Networking Lab", roomNo: "CS-103", capacity: 20 },
    { name: "Server Room", roomNo: "CS-001" },
  ]);
  console.log("Labs created");

  // ---- Assets ----
  await Asset.deleteMany({});
  await Complaint.deleteMany({});

  const brands = ["Dell", "HP", "Lenovo"];
  const cpus = ["i3-10100", "i5-10500", "i5-12400", "i7-12700"];
  const rams = ["4GB", "8GB", "16GB"];
  const storages = ["256GB SSD", "512GB SSD", "1TB HDD"];
  const statuses = ["Working", "Working", "Working", "Working", "Working", "Working", "Faulty", "Under Repair"];

  const pcs = [];
  for (let i = 1; i <= 30; i++) {
    const lab = i <= 15 ? labs[0] : labs[1];
    const pc = await Asset.create({
      assetTag: `CS-PC-${pad(i)}`,
      type: "PC",
      brand: pick(brands, i),
      model: `Desktop-${1000 + i}`,
      serialNo: `PCSN${pad(i, 5)}`,
      specs: { cpu: pick(cpus, i), ram: pick(rams, i), storage: pick(storages, i), os: "Windows 11" },
      purchaseDate: new Date(2022, i % 12, 10),
      warrantyExpiry: new Date(2025 + (i % 3), i % 12, 10),
      cost: 40000 + (i % 4) * 5000,
      lab: lab._id,
      status: pick(statuses, i),
    });
    pcs.push(pc);

    await Asset.insertMany([
      { assetTag: `CS-MON-${pad(i)}`, type: "Monitor", brand: pick(["HP", "Dell", "Acer"], i), model: "22 inch",
        serialNo: `MONSN${pad(i, 5)}`, lab: lab._id, parentAsset: pc._id, status: "Working" },
      { assetTag: `CS-KB-${pad(i)}`, type: "Keyboard", brand: "Logitech", lab: lab._id, parentAsset: pc._id, status: "Working" },
      { assetTag: `CS-MS-${pad(i)}`, type: "Mouse", brand: "Logitech", lab: lab._id, parentAsset: pc._id, status: "Working" },
    ]);
  }

  await Asset.insertMany([
    { assetTag: "CS-SW-001", type: "Switch", brand: "Cisco", model: "Catalyst 2960", lab: labs[2]._id, status: "Working" },
    { assetTag: "CS-SW-002", type: "Switch", brand: "TP-Link", model: "TL-SG1024", lab: labs[2]._id, status: "Working" },
    { assetTag: "CS-RT-001", type: "Router", brand: "Cisco", model: "ISR 1100", lab: labs[2]._id, status: "Faulty" },
    { assetTag: "CS-PRJ-001", type: "Projector", brand: "Epson", model: "EB-X06", lab: labs[0]._id, status: "Working" },
    { assetTag: "CS-PRJ-002", type: "Projector", brand: "BenQ", model: "MS550", lab: labs[1]._id, status: "Under Repair" },
    { assetTag: "CS-PRN-001", type: "Printer", brand: "HP", model: "LaserJet 1020", lab: labs[1]._id, status: "Working" },
    { assetTag: "CS-UPS-001", type: "UPS", brand: "APC", model: "1KVA", lab: labs[3]._id, status: "Working" },
    { assetTag: "CS-UPS-002", type: "UPS", brand: "APC", model: "2KVA", lab: labs[3]._id, status: "Retired" },
  ]);

  // ---- Complaints ----
  await Complaint.insertMany([
    { asset: pcs[2]._id, submittedBy: { name: "Rahul", contact: "CS21001" }, description: "PC start nahi ho raha", priority: "High" },
    { asset: pcs[5]._id, submittedBy: { name: "Priya", contact: "CS21014" }, description: "Internet nahi chal raha", priority: "Medium" },
    { asset: pcs[9]._id, submittedBy: { name: "Amit", contact: "CS21030" }, description: "Screen flicker karti hai", priority: "Low", status: "In Progress" },
    { asset: pcs[12]._id, submittedBy: { name: "Neha", contact: "CS21042" }, description: "Keyboard keys kaam nahi kar rahi", priority: "Medium", status: "Resolved", resolutionNote: "Keyboard replace kiya", resolvedAt: new Date() },
  ]);
   console.log("Assets:", await Asset.countDocuments(), "| Complaints:", await Complaint.countDocuments());
  process.exit();
})();