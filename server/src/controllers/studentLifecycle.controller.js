const lifecycleService = require("../services/studentLifecycle.service");
const sendResponse = require("../utils/response");

const getEnrollmentHistory = async (req, res) => {
    try {
        const history = await lifecycleService.getEnrollmentHistory(req.params.id);
        return sendResponse(res, 200, true, "Enrollment history fetched successfully", history);
    } catch (error) {
        console.error("Get enrollment history error:", error);
        return sendResponse(res, 500, false, "Unable to fetch enrollment history", null);
    }
};

const changeStudentLifecycle = async (req, res) => {
    const eventType = String(req.body.event_type || "").toUpperCase();
    const effectiveDate = req.body.effective_date || new Date().toISOString().slice(0, 10);
    const reason = String(req.body.reason || "").trim();

    if (!["ARCHIVED", "WITHDRAWN", "TRANSFERRED"].includes(eventType)) {
        return sendResponse(res, 400, false, "A valid lifecycle action is required", null);
    }
    if (!reason) {
        return sendResponse(res, 400, false, "A reason is required for this action", null);
    }

    try {
        if (eventType === "ARCHIVED") {
            await lifecycleService.archiveStudent(req.params.id, effectiveDate, reason);
        } else {
            await lifecycleService.withdrawOrTransferStudent(req.params.id, eventType, effectiveDate, reason);
        }
        return sendResponse(res, 200, true, `Student ${eventType.toLowerCase()} successfully`, null);
    } catch (error) {
        console.error("Student lifecycle update error:", error);
        const status = error.message === "Student not found" || error.message === "Student has no active enrollment" ? 404 : 500;
        return sendResponse(res, status, false, error.message || "Unable to update student", null);
    }
};

const promoteStudent = async (req, res) => {
    const { academic_year_id, board_id, grade_id, section_id, roll_number, effective_date, remarks } = req.body;
    if (![academic_year_id, board_id, grade_id, section_id].every(Boolean)) {
        return sendResponse(res, 400, false, "Target academic year, board, grade and section are required", null);
    }

    try {
        const result = await lifecycleService.promoteStudent(req.params.id, {
            academic_year_id, board_id, grade_id, section_id, roll_number,
        }, effective_date || new Date().toISOString().slice(0, 10), String(remarks || "").trim());
        return sendResponse(res, 201, true, "Student promoted successfully", result);
    } catch (error) {
        console.error("Student promotion error:", error);
        return sendResponse(res, 400, false, error.message || "Unable to promote student", null);
    }
};

module.exports = { getEnrollmentHistory, changeStudentLifecycle, promoteStudent };
