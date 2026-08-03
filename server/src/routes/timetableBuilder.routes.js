const router = require("express").Router();
const db = require("../config/database");
const { requireAuth, requirePermission } = require("../middleware/auth.middleware");
const audit = require("../services/audit.service");
const { validateTimetable } = require("../services/timetableValidation.service");
const sendResponse = require("../utils/response");

router.use(requireAuth);

const fail = (res, status, message, data = null) => sendResponse(res, status, false, message, data);
const blockingPayload = (validation) => ({
    valid: false,
    blocking_conflict_count: validation.conflicts.filter((item) => item.blocking).length,
    conflicts: validation.conflicts
});
const getVersion = async (schoolId, versionId) => {
    const [[version]] = await db.promise().query(
        "SELECT * FROM timetable_versions WHERE school_id=? AND timetable_version_id=?",
        [schoolId, versionId]
    );
    return version || null;
};
const getEntry = async (schoolId, versionId, entryId) => {
    const [[entry]] = await db.promise().query(
        "SELECT * FROM timetable_entries WHERE school_id=? AND timetable_version_id=? AND timetable_entry_id=?",
        [schoolId, versionId, entryId]
    );
    return entry || null;
};
const writeAudit = (req, action, entityType, entityId, beforeData, afterData) => audit.writeAuditLog({
    schoolId: req.tenant.school_id,
    actorUserId: req.auth.user_id,
    action,
    entityType,
    entityId: String(entityId),
    beforeData,
    afterData,
    ipAddress: req.ip
});

const activeVersionScope = async (schoolId, body) => {
    const [[scope]] = await db.promise().query(
        `SELECT 1
         FROM academic_years ay
         JOIN school_classes c ON c.class_id=? AND c.school_id=? AND c.status='ACTIVE'
         JOIN class_sections s ON s.section_id=? AND s.school_id=? AND s.class_id=c.class_id AND s.academic_year_id=ay.academic_year_id AND s.status='ACTIVE'
         WHERE ay.school_id=? AND ay.academic_year_id=? AND ay.status='ACTIVE'`,
        [body.class_id, schoolId, body.section_id, schoolId, schoolId, body.academic_year_id]
    );
    return Boolean(scope);
};

router.get("/versions", requirePermission("timetable.read"), async (req, res) => {
    try {
        const where = ["school_id=?"];
        const values = [req.tenant.school_id];
        for (const key of ["academic_year_id", "class_id", "section_id", "status"]) {
            if (req.query[key]) { where.push(`${key}=?`); values.push(req.query[key]); }
        }
        const [versions] = await db.promise().query(
            `SELECT * FROM timetable_versions WHERE ${where.join(" AND ")} ORDER BY academic_year_id DESC, class_id, section_id, version_number DESC`,
            values
        );
        return sendResponse(res, 200, true, "Timetable versions fetched", versions);
    } catch {
        return fail(res, 500, "Unable to fetch timetable versions");
    }
});

router.post("/versions", requirePermission("timetable.manage"), async (req, res) => {
    try {
        const body = req.body || {};
        const schoolId = req.tenant.school_id;
        if (!body.academic_year_id || !body.class_id || !body.section_id) return fail(res, 400, "Academic year, class, and section are required");
        if (!await activeVersionScope(schoolId, body)) return fail(res, 400, "Academic year, class, and section must be active records in this school");
        const connection = db.promise();
        const [[number]] = await connection.query(
            "SELECT COALESCE(MAX(version_number),0)+1 AS next_number FROM timetable_versions WHERE school_id=? AND academic_year_id=? AND class_id=? AND section_id=?",
            [schoolId, body.academic_year_id, body.class_id, body.section_id]
        );
        const [result] = await connection.query(
            "INSERT INTO timetable_versions(school_id,academic_year_id,class_id,section_id,version_number,name,created_by_user_id) VALUES(?,?,?,?,?,?,?)",
            [schoolId, body.academic_year_id, body.class_id, body.section_id, number.next_number, String(body.name || `Version ${number.next_number}`).trim(), req.auth.user_id]
        );
        const version = await getVersion(schoolId, result.insertId);
        await writeAudit(req, "timetable.draft_created", "timetable_version", result.insertId, null, version);
        return sendResponse(res, 201, true, "Timetable draft created", version);
    } catch {
        return fail(res, 500, "Unable to create timetable draft");
    }
});

router.get("/versions/:id", requirePermission("timetable.read"), async (req, res) => {
    try {
        const schoolId = req.tenant.school_id;
        const version = await getVersion(schoolId, req.params.id);
        if (!version) return fail(res, 404, "Timetable version not found");
        const [entries] = await db.promise().query(
            `SELECT e.*, p.period_name, p.period_type
             FROM timetable_entries e JOIN timetable_periods p ON p.period_id=e.period_id
             WHERE e.school_id=? AND e.timetable_version_id=? ORDER BY e.day_of_week, p.start_time, p.display_order`,
            [schoolId, version.timetable_version_id]
        );
        return sendResponse(res, 200, true, "Timetable fetched", { version, entries });
    } catch {
        return fail(res, 500, "Unable to fetch timetable");
    }
});

router.put("/versions/:id/entries", requirePermission("timetable.manage"), async (req, res) => {
    try {
        const schoolId = req.tenant.school_id;
        const version = await getVersion(schoolId, req.params.id);
        const body = req.body || {};
        if (!version) return fail(res, 404, "Timetable version not found");
        if (version.status !== "DRAFT") return fail(res, 409, "Published and archived timetables are read-only");
        if (!body.day_of_week || !body.period_id) return fail(res, 400, "Working day and timetable period are required");

        const [[period]] = await db.promise().query(
            "SELECT period_type FROM timetable_periods WHERE school_id=? AND period_id=?",
            [schoolId, body.period_id]
        );
        if (period?.period_type === "TEACHING" && (!body.subject_id || !body.staff_id)) {
            return fail(res, 400, "Teaching periods require both a subject and teacher");
        }

        const [[existing]] = await db.promise().query(
            "SELECT * FROM timetable_entries WHERE school_id=? AND timetable_version_id=? AND day_of_week=? AND period_id=?",
            [schoolId, version.timetable_version_id, body.day_of_week, body.period_id]
        );
        const proposedEntry = {
            timetable_entry_id: existing?.timetable_entry_id,
            school_id: schoolId,
            day_of_week: body.day_of_week,
            period_id: Number(body.period_id),
            subject_id: body.subject_id ? Number(body.subject_id) : null,
            staff_id: body.staff_id ? Number(body.staff_id) : null,
            room: body.room || null,
            notes: body.notes || null,
            override_reason: body.override_reason || null
        };
        const validation = await validateTimetable({ schoolId, versionId: version.timetable_version_id, proposedEntry });
        if (!validation.valid) return fail(res, 409, "Timetable entry has blocking conflicts", blockingPayload(validation));

        let entryId = existing?.timetable_entry_id;
        if (existing) {
            await db.promise().query(
                "UPDATE timetable_entries SET subject_id=?,staff_id=?,room=?,notes=?,override_reason=? WHERE school_id=? AND timetable_entry_id=?",
                [proposedEntry.subject_id, proposedEntry.staff_id, proposedEntry.room, proposedEntry.notes, proposedEntry.override_reason, schoolId, entryId]
            );
        } else {
            const [result] = await db.promise().query(
                "INSERT INTO timetable_entries(timetable_version_id,school_id,day_of_week,period_id,subject_id,staff_id,room,notes,override_reason) VALUES(?,?,?,?,?,?,?,?,?)",
                [version.timetable_version_id, schoolId, proposedEntry.day_of_week, proposedEntry.period_id, proposedEntry.subject_id, proposedEntry.staff_id, proposedEntry.room, proposedEntry.notes, proposedEntry.override_reason]
            );
            entryId = result.insertId;
        }
        const saved = await getEntry(schoolId, version.timetable_version_id, entryId);
        await writeAudit(req, existing ? "timetable.entry_updated" : "timetable.entry_created", "timetable_entry", entryId, existing || null, saved);
        return sendResponse(res, existing ? 200 : 201, true, "Timetable entry saved", saved);
    } catch {
        return fail(res, 500, "Unable to save timetable entry");
    }
});

router.delete("/versions/:id/entries/:entryId", requirePermission("timetable.manage"), async (req, res) => {
    try {
        const schoolId = req.tenant.school_id;
        const version = await getVersion(schoolId, req.params.id);
        if (!version) return fail(res, 404, "Timetable version not found");
        if (version.status !== "DRAFT") return fail(res, 409, "Published and archived timetables are read-only");
        const entry = await getEntry(schoolId, version.timetable_version_id, req.params.entryId);
        if (!entry) return fail(res, 404, "Timetable entry not found");
        await db.promise().query("DELETE FROM timetable_entries WHERE school_id=? AND timetable_version_id=? AND timetable_entry_id=?", [schoolId, version.timetable_version_id, req.params.entryId]);
        await writeAudit(req, "timetable.entry_removed", "timetable_entry", req.params.entryId, entry, null);
        return sendResponse(res, 200, true, "Timetable cell cleared", null);
    } catch {
        return fail(res, 500, "Unable to clear timetable cell");
    }
});

router.post("/versions/:id/validate", requirePermission("timetable.read"), async (req, res) => {
    try {
        const schoolId = req.tenant.school_id;
        const version = await getVersion(schoolId, req.params.id);
        if (!version) return fail(res, 404, "Timetable version not found");
        const validation = await validateTimetable({ schoolId, versionId: version.timetable_version_id });
        const data = { valid: validation.valid, blocking_conflict_count: validation.conflicts.filter((item) => item.blocking).length, conflicts: validation.conflicts, validated_at: new Date().toISOString() };
        await writeAudit(req, "timetable.validated", "timetable_version", version.timetable_version_id, null, data);
        return sendResponse(res, 200, true, validation.valid ? "Timetable is valid" : "Validation found conflicts", data);
    } catch {
        return fail(res, 500, "Unable to validate timetable");
    }
});

router.post("/versions/:id/publish", requirePermission("timetable.publish"), async (req, res) => {
    try {
        const schoolId = req.tenant.school_id;
        const version = await getVersion(schoolId, req.params.id);
        if (!version) return fail(res, 404, "Timetable version not found");
        if (version.status !== "DRAFT") return fail(res, 409, "Only draft timetables can be published");
        const validation = await validateTimetable({ schoolId, versionId: version.timetable_version_id });
        if (!validation.valid) return fail(res, 409, "Timetable has blocking conflicts", blockingPayload(validation));
        await db.promise().query("UPDATE timetable_versions SET status='PUBLISHED',published_at=NOW() WHERE school_id=? AND timetable_version_id=? AND status='DRAFT'", [schoolId, version.timetable_version_id]);
        const published = await getVersion(schoolId, version.timetable_version_id);
        await db.promise().query(
            "INSERT INTO timetable_publication_history(timetable_version_id,school_id,action,actor_user_id,details) VALUES(?,?,?,?,?)",
            [version.timetable_version_id, schoolId, "PUBLISHED", req.auth.user_id, JSON.stringify({ version_number: version.version_number })]
        );
        await writeAudit(req, "timetable.published", "timetable_version", version.timetable_version_id, version, published);
        return sendResponse(res, 200, true, "Timetable published", published);
    } catch {
        return fail(res, 500, "Unable to publish timetable");
    }
});

router.post("/versions/:id/archive", requirePermission("timetable.manage"), async (req, res) => {
    try {
        const schoolId = req.tenant.school_id;
        const version = await getVersion(schoolId, req.params.id);
        if (!version) return fail(res, 404, "Timetable version not found");
        if (!['DRAFT', 'PUBLISHED'].includes(version.status)) return fail(res, 409, "This timetable version is already archived");
        await db.promise().query("UPDATE timetable_versions SET status='ARCHIVED',archived_at=NOW() WHERE school_id=? AND timetable_version_id=? AND status IN ('DRAFT','PUBLISHED')", [schoolId, version.timetable_version_id]);
        const archived = await getVersion(schoolId, version.timetable_version_id);
        await db.promise().query(
            "INSERT INTO timetable_publication_history(timetable_version_id,school_id,action,actor_user_id,details) VALUES(?,?,?,?,?)",
            [version.timetable_version_id, schoolId, "ARCHIVED", req.auth.user_id, JSON.stringify({ previous_status: version.status })]
        );
        await writeAudit(req, "timetable.archived", "timetable_version", version.timetable_version_id, version, archived);
        return sendResponse(res, 200, true, "Timetable archived", archived);
    } catch {
        return fail(res, 500, "Unable to archive timetable");
    }
});

module.exports = router;
