const router = require("express").Router();
const { protect, allow } = require("../middleware/auth");
const c = require("../controllers/assetController");

router.use(protect);
router.get("/", c.getAssets);
router.get("/:id", c.getAsset);
router.post("/", allow("admin", "technician"), c.createAsset);
router.put("/:id", allow("admin", "technician"), c.updateAsset);
router.delete("/:id", allow("admin"), c.deleteAsset);

module.exports = router;