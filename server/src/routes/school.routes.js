const express = require("express");
const controller = require("../controllers/school.controller");
const { requireAuth, requirePermission } = require("../middleware/auth.middleware");

const router = express.Router();
router.get("/profile", requireAuth, requirePermission("school.read"), controller.getSchoolProfile);
router.put("/profile", requireAuth, requirePermission("school.manage"), controller.updateSchoolProfile);
module.exports = router;
