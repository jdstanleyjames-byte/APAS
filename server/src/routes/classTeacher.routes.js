const router = require("express").Router();
const { requireAuth, requirePermission } = require("../middleware/auth.middleware");
const service = require("../services/classTeacher.service");
const audit = require("../services/audit.service");
const sendResponse = require("../utils/response");

router.use(requireAuth);

const fail = (res, status, message, data = null) => sendResponse(res, status, false, message, data);
const log = (req, action, id, beforeData, afterData) => audit.writeAuditLog({
    schoolId: req.tenant.school_id, actorUserId: req.auth.user_id, action,
    entityType: "class_teacher_assignment", entityId: String(id), beforeData, afterData, ipAddress: req.ip
});
const shape = (body = {}) => ({
    academic_year_id: body.academic_year_id ? Number(body.academic_year_id) : null,
    class_id: body.class_id ? Number(body.class_id) : null,
    section_id: body.section_id ? Number(body.section_id) : null,
    primary_staff_id: body.primary_staff_id ? Number(body.primary_staff_id) : null,
    co_staff_id: body.co_staff_id ? Number(body.co_staff_id) : null,
    effective_start_date: body.effective_start_date || null,
    effective_end_date: body.effective_end_date || null,
    previous_effective_end_date: body.previous_effective_end_date || null,
    first_period_override_reason: String(body.first_period_override_reason || "").trim() || null,
    reason: String(body.reason || "").trim() || null
});

router.get("/settings", requirePermission("class_teacher.read"), async (req, res) => {
    try { return sendResponse(res, 200, true, "Class Teacher settings fetched", await service.settings(req.tenant.school_id)); }
    catch { return fail(res, 500, "Unable to fetch Class Teacher settings"); }
});
router.put("/settings", requirePermission("class_teacher.manage"), async (req, res) => {
    try {
        const before = await service.settings(req.tenant.school_id);
        const after = await service.updateSettings(req.tenant.school_id, req.body || {});
        await audit.writeAuditLog({ schoolId: req.tenant.school_id, actorUserId: req.auth.user_id, action: "class_teacher.settings_updated", entityType: "class_teacher_settings", entityId: String(req.tenant.school_id), beforeData: before, afterData: after, ipAddress: req.ip });
        return sendResponse(res, 200, true, "Class Teacher settings updated", after);
    } catch { return fail(res, 500, "Unable to update Class Teacher settings"); }
});
router.get("/resolve", requirePermission("class_teacher.read"), async (req, res) => {
    const date = req.query.date || new Date().toISOString().slice(0, 10);
    if (!req.query.section_id) return fail(res, 400, "Section and date are required");
    try {
        const assignment = await service.resolve(req.tenant.school_id, req.query.section_id, date);
        return sendResponse(res, 200, true, assignment ? "Class Teacher resolved" : "No active Class Teacher assignment for this date", assignment);
    } catch { return fail(res, 500, "Unable to resolve Class Teacher"); }
});
router.get("/", requirePermission("class_teacher.read"), async (req, res) => {
    try { return sendResponse(res, 200, true, "Class Teacher assignments fetched", await service.list(req.tenant.school_id, req.query)); }
    catch { return fail(res, 500, "Unable to fetch Class Teacher assignments"); }
});
router.get("/:id", requirePermission("class_teacher.read"), async (req, res) => {
    try { const row = await service.one(req.tenant.school_id, req.params.id); return row ? sendResponse(res, 200, true, "Class Teacher assignment fetched", row) : fail(res, 404, "Class Teacher assignment not found"); }
    catch { return fail(res, 500, "Unable to fetch Class Teacher assignment"); }
});
router.post("/", requirePermission("class_teacher.manage"), async (req, res) => {
    try {
        const result = await service.create(req.tenant.school_id, shape(req.body), req.auth.user_id);
        if (result.error) return fail(res, result.status || 400, result.error, result.preference || null);
        await log(req, result.assignment.first_period_override_reason ? "class_teacher.first_period_overridden" : "class_teacher.created", result.assignment.class_teacher_assignment_id, null, result.assignment);
        return sendResponse(res, 201, true, "Class Teacher assignment created", { assignment: result.assignment, preference: result.preference });
    } catch (error) { return fail(res, error.code === "ER_DUP_ENTRY" ? 409 : 500, error.code === "ER_DUP_ENTRY" ? "This Section already has an active Primary Class Teacher" : "Unable to create Class Teacher assignment"); }
});
router.put("/:id", requirePermission("class_teacher.manage"), async (req, res) => {
    try {
        const result = await service.update(req.tenant.school_id, req.params.id, shape(req.body), req.auth.user_id);
        if (result.error) return fail(res, result.status || 400, result.error, result.preference || null);
        await log(req, result.assignment.first_period_override_reason ? "class_teacher.first_period_overridden" : "class_teacher.updated", result.assignment.class_teacher_assignment_id, result.before, result.assignment);
        return sendResponse(res, 200, true, "Class Teacher assignment updated", { assignment: result.assignment, preference: result.preference });
    } catch { return fail(res, 500, "Unable to update Class Teacher assignment"); }
});
router.post("/:id/reassign", requirePermission("class_teacher.manage"), async (req, res) => {
    try {
        const result = await service.reassign(req.tenant.school_id, req.params.id, shape(req.body), req.auth.user_id);
        if (result.error) return fail(res, result.status || 400, result.error);
        await log(req, "class_teacher.reassigned", result.assignment.class_teacher_assignment_id, result.before, result.assignment);
        return sendResponse(res, 201, true, "Class Teacher reassigned; previous assignment is preserved in history", { assignment: result.assignment, preference: result.preference });
    } catch { return fail(res, 500, "Unable to reassign Class Teacher"); }
});
for (const [path, status] of [["archive", "ARCHIVED"], ["restore", "ACTIVE"]]) {
    router.post(`/:id/${path}`, requirePermission("class_teacher.manage"), async (req, res) => {
        try {
            const result = await service.setStatus(req.tenant.school_id, req.params.id, status, req.auth.user_id);
            if (result.error) return fail(res, result.status || 400, result.error);
            await log(req, `class_teacher.${path}d`, result.assignment.class_teacher_assignment_id, result.before, result.assignment);
            return sendResponse(res, 200, true, `Class Teacher assignment ${path}d`, result.assignment);
        } catch { return fail(res, 500, "Unable to update Class Teacher assignment"); }
    });
}

module.exports = router;
