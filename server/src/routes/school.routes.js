const express = require("express");
const controller = require("../controllers/school.controller");

const router = express.Router();
router.get("/profile", controller.getSchoolProfile);
router.put("/profile", controller.updateSchoolProfile);
module.exports = router;
