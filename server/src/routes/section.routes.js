const express = require("express");

const router = express.Router();

const sectionController =
    require("../controllers/section.controller");


// ==========================================
// GET ALL SECTIONS
// ==========================================

router.get(
    "/",
    sectionController.getAllSections
);


// ==========================================
// GET SECTIONS BY GRADE
// ==========================================

router.get(
    "/grade/:gradeId",
    sectionController.getSectionsByGrade
);


// ==========================================
// CREATE NEW SECTION
// ==========================================

router.post(
    "/",
    sectionController.createSection
);


// ==========================================
// UPDATE SECTION ACTIVE STATUS
// ==========================================

router.put(
    "/:id/status",
    sectionController.updateSectionStatus
);


module.exports = router;