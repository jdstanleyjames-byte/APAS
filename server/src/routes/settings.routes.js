const express = require("express");

const router = express.Router();

const settingsController =
require("../controllers/settings.controller");

router.get(
    "/",
    settingsController.getSettings
);

router.put(
    "/",
    settingsController.updateSetting
);

router.get(
    "/academic-years",
    settingsController.getAcademicYears
);

module.exports = router;