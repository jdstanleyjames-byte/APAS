const express = require("express");

const router = express.Router();

const academicYearController =
    require("../controllers/academicYear.controller");


// ==========================================
// GET ALL ACADEMIC YEARS
// ==========================================

router.get(
    "/",
    academicYearController.getAllAcademicYears
);


// ==========================================
// GET ACTIVE ACADEMIC YEAR
// ==========================================

router.get(
    "/active",
    academicYearController.getActiveAcademicYear
);


// ==========================================
// GET ACADEMIC YEAR BY ID
// ==========================================

router.get(
    "/:id",
    academicYearController.getAcademicYearById
);


// ==========================================
// CREATE ACADEMIC YEAR
// ==========================================

router.post(
    "/",
    academicYearController.createAcademicYear
);


// ==========================================
// UPDATE ACADEMIC YEAR
// ==========================================

router.put(
    "/:id",
    academicYearController.updateAcademicYear
);


// ==========================================
// ACTIVATE ACADEMIC YEAR
// ==========================================

router.put(
    "/:id/activate",
    academicYearController.setActiveAcademicYear
);


module.exports = router;