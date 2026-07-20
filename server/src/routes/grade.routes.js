const express = require("express");

const router = express.Router();

const gradeController = require("../controllers/grade.controller");


router.get("/", gradeController.getAllGrades);

router.get("/:id", gradeController.getGradeById);


module.exports = router;