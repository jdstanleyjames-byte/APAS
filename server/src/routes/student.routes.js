const express = require("express");

const router = express.Router();

const studentController = require("../controllers/student.controller");


router.get("/", studentController.getStudents);

router.get(
    "/search",
    studentController.searchStudents
);

router.post("/", studentController.createStudent);

router.get(
    "/next-admission-number",
    studentController.getNextAdmissionNumber
);

router.get(
    "/check-eligibility",
    studentController.checkEligibility
);

router.get("/:id", studentController.getStudentById);

router.put(
    "/:id",
    studentController.updateStudent
);


module.exports = router;
