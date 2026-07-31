const express = require("express");
const controller = require("../controllers/studentLifecycle.controller");

const router = express.Router();

router.get("/:id/enrollment-history", controller.getEnrollmentHistory);
router.post("/:id/lifecycle", controller.changeStudentLifecycle);
router.post("/:id/promote", controller.promoteStudent);

module.exports = router;
