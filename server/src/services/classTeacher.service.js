const db = require("../config/database");

const baseSelect = `SELECT a.*, ay.academic_year, c.class_name, s.section_name,
    CONCAT(p.first_name,' ',p.last_name) AS primary_teacher_name,
    CONCAT(co.first_name,' ',co.last_name) AS co_teacher_name
    FROM class_teacher_assignments a
    JOIN academic_years ay ON ay.academic_year_id=a.academic_year_id AND ay.school_id=a.school_id
    JOIN school_classes c ON c.class_id=a.class_id AND c.school_id=a.school_id
    JOIN class_sections s ON s.section_id=a.section_id AND s.school_id=a.school_id
    JOIN staff p ON p.staff_id=a.primary_staff_id AND p.school_id=a.school_id
    LEFT JOIN staff co ON co.staff_id=a.co_staff_id AND co.school_id=a.school_id`;

const one = async (schoolId, id) => {
    const [rows] = await db.promise().query(`${baseSelect} WHERE a.school_id=? AND a.class_teacher_assignment_id=?`, [schoolId, id]);
    return rows[0] || null;
};

const settings = async (schoolId) => {
    const [[row]] = await db.promise().query(
        "SELECT class_teacher_multi_section_allowed,prefer_class_teacher_first_teaching_period FROM schools WHERE school_id=?",
        [schoolId]
    );
    return row || null;
};

const list = async (schoolId, query = {}) => {
    const where = ["a.school_id=?"];
    const values = [schoolId];
    for (const key of ["academic_year_id", "class_id", "section_id", "primary_staff_id", "status"]) {
        if (query[key]) { where.push(`a.${key}=?`); values.push(query[key]); }
    }
    if (query.search) {
        where.push("(p.first_name LIKE ? OR p.last_name LIKE ? OR co.first_name LIKE ? OR co.last_name LIKE ? OR c.class_name LIKE ? OR s.section_name LIKE ?)");
        values.push(...Array(6).fill(`%${query.search}%`));
    }
    const [rows] = await db.promise().query(`${baseSelect} WHERE ${where.join(" AND ")} ORDER BY ay.start_date DESC,c.display_order,s.section_name,a.effective_start_date DESC`, values);
    return rows;
};

const activeStaff = async (schoolId, id) => {
    const [[row]] = await db.promise().query("SELECT staff_id FROM staff WHERE school_id=? AND staff_id=? AND employment_status='ACTIVE'", [schoolId, id]);
    return Boolean(row);
};

const validateReferences = async (schoolId, data, excludeId = null) => {
    if (!data.academic_year_id || !data.class_id || !data.section_id || !data.primary_staff_id || !data.effective_start_date) return "Academic Year, Class, Section, Primary Class Teacher, and Effective Start Date are required";
    if (data.co_staff_id && String(data.primary_staff_id) === String(data.co_staff_id)) return "Primary and Co-Class Teacher must be different staff members";
    if (data.effective_end_date && data.effective_end_date < data.effective_start_date) return "Effective End Date must be after the Effective Start Date";
    const [[scope]] = await db.promise().query(
        `SELECT 1 FROM academic_years y
         JOIN school_classes c ON c.school_id=y.school_id AND c.class_id=? AND c.status='ACTIVE'
         JOIN class_sections s ON s.school_id=y.school_id AND s.section_id=? AND s.class_id=c.class_id AND s.academic_year_id=y.academic_year_id AND s.status='ACTIVE'
         WHERE y.school_id=? AND y.academic_year_id=? AND y.status <> 'ARCHIVED'`,
        [data.class_id, data.section_id, schoolId, data.academic_year_id]
    );
    if (!scope) return "Academic Year, Class, and Section must be active related records in this school";
    if (!await activeStaff(schoolId, data.primary_staff_id) || (data.co_staff_id && !await activeStaff(schoolId, data.co_staff_id))) return "Primary and Co-Class Teachers must be active staff members in this school";
    const config = await settings(schoolId);
    if (!config?.class_teacher_multi_section_allowed) {
        const conditions = ["school_id=?", "primary_staff_id=?", "status='ACTIVE'", "(effective_end_date IS NULL OR effective_end_date>=?)"];
        const values = [schoolId, data.primary_staff_id, data.effective_start_date];
        if (excludeId) { conditions.push("class_teacher_assignment_id<>?"); values.push(excludeId); }
        const [[existing]] = await db.promise().query(`SELECT class_teacher_assignment_id FROM class_teacher_assignments WHERE ${conditions.join(" AND ")} LIMIT 1`, values);
        if (existing) return "This school does not allow one Primary Class Teacher to be assigned to multiple Sections at the same time";
    }
    return null;
};

const writeHistory = async (connection, schoolId, assignmentId, action, actorUserId, beforeData, afterData, reason = null) => connection.query(
    "INSERT INTO class_teacher_assignment_history(class_teacher_assignment_id,school_id,action,actor_user_id,reason,before_data,after_data) VALUES(?,?,?,?,?,?,?)",
    [assignmentId, schoolId, action, actorUserId, reason, beforeData ? JSON.stringify(beforeData) : null, afterData ? JSON.stringify(afterData) : null]
);

const firstTeachingPeriodPreference = async (schoolId, assignment) => {
    const config = await settings(schoolId);
    if (!config?.prefer_class_teacher_first_teaching_period) return { enabled: false, timetable_available: false, warning: null };
    const [[version]] = await db.promise().query(
        "SELECT timetable_version_id FROM timetable_versions WHERE school_id=? AND academic_year_id=? AND class_id=? AND section_id=? AND status IN ('DRAFT','PUBLISHED') ORDER BY status='PUBLISHED' DESC,version_number DESC LIMIT 1",
        [schoolId, assignment.academic_year_id, assignment.class_id, assignment.section_id]
    );
    if (!version) return { enabled: true, timetable_available: false, warning: null };
    const [[first]] = await db.promise().query(
        `SELECT e.timetable_entry_id,e.staff_id,p.period_name,e.day_of_week
         FROM timetable_entries e JOIN timetable_periods p ON p.period_id=e.period_id AND p.school_id=e.school_id
         WHERE e.school_id=? AND e.timetable_version_id=? AND p.period_type='TEACHING'
         ORDER BY FIELD(e.day_of_week,'MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'),p.start_time,p.display_order LIMIT 1`,
        [schoolId, version.timetable_version_id]
    );
    if (first?.staff_id && Number(first.staff_id) === Number(assignment.primary_staff_id)) return { enabled: true, timetable_available: true, warning: null, first_period: first };
    return { enabled: true, timetable_available: true, warning: "Primary Class Teacher is not scheduled for the first teaching period.", first_period: first || null };
};

const create = async (schoolId, data, actorUserId) => {
    const error = await validateReferences(schoolId, data);
    if (error) return { error };
    const connection = db.promise();
    const [result] = await connection.query(
        "INSERT INTO class_teacher_assignments(school_id,academic_year_id,class_id,section_id,primary_staff_id,co_staff_id,effective_start_date,effective_end_date,first_period_override_reason,created_by_user_id) VALUES(?,?,?,?,?,?,?,?,?,?)",
        [schoolId, data.academic_year_id, data.class_id, data.section_id, data.primary_staff_id, data.co_staff_id || null, data.effective_start_date, data.effective_end_date || null, data.first_period_override_reason || null, actorUserId]
    );
    const assignment = await one(schoolId, result.insertId);
    const preference = await firstTeachingPeriodPreference(schoolId, assignment);
    if (preference.warning && !data.first_period_override_reason) {
        await connection.query("DELETE FROM class_teacher_assignments WHERE school_id=? AND class_teacher_assignment_id=?", [schoolId, result.insertId]);
        return { error: `${preference.warning} Provide an override reason to continue.`, preference };
    }
    await writeHistory(connection, schoolId, result.insertId, data.first_period_override_reason ? "FIRST_PERIOD_OVERRIDE" : "CREATED", actorUserId, null, assignment, data.first_period_override_reason || null);
    return { assignment, preference };
};

const update = async (schoolId, id, data, actorUserId) => {
    const before = await one(schoolId, id);
    if (!before) return { error: "Class Teacher assignment not found", status: 404 };
    if (before.status !== "ACTIVE") return { error: "Restore the assignment before editing", status: 409 };
    const error = await validateReferences(schoolId, data, id);
    if (error) return { error };
    const candidate = { ...before, ...data };
    const preference = await firstTeachingPeriodPreference(schoolId, candidate);
    if (preference.warning && !data.first_period_override_reason) return { error: `${preference.warning} Provide an override reason to continue.`, preference };
    await db.promise().query(
        "UPDATE class_teacher_assignments SET academic_year_id=?,class_id=?,section_id=?,primary_staff_id=?,co_staff_id=?,effective_start_date=?,effective_end_date=?,first_period_override_reason=? WHERE school_id=? AND class_teacher_assignment_id=?",
        [data.academic_year_id, data.class_id, data.section_id, data.primary_staff_id, data.co_staff_id || null, data.effective_start_date, data.effective_end_date || null, data.first_period_override_reason || null, schoolId, id]
    );
    const assignment = await one(schoolId, id);
    await writeHistory(db.promise(), schoolId, id, data.first_period_override_reason ? "FIRST_PERIOD_OVERRIDE" : "UPDATED", actorUserId, before, assignment, data.first_period_override_reason || null);
    return { assignment, before, preference };
};

const reassign = async (schoolId, id, data, actorUserId) => {
    const before = await one(schoolId, id);
    if (!before) return { error: "Class Teacher assignment not found", status: 404 };
    if (before.status !== "ACTIVE") return { error: "Only an active assignment can be reassigned", status: 409 };
    const next = { ...before, ...data, academic_year_id: before.academic_year_id, class_id: before.class_id, section_id: before.section_id };
    const error = await validateReferences(schoolId, next, id);
    if (error) return { error };
    const preference = await firstTeachingPeriodPreference(schoolId, next);
    if (preference.warning && !next.first_period_override_reason) return { error: `${preference.warning} Provide an override reason to continue.`, preference };
    const oldEnd = data.previous_effective_end_date || before.effective_end_date;
    if (!oldEnd || oldEnd < before.effective_start_date || oldEnd >= next.effective_start_date) return { error: "Provide a previous Effective End Date after the prior start date and before the reassignment start date" };
    const connection = db.promise();
    await connection.beginTransaction();
    try {
        await connection.query("UPDATE class_teacher_assignments SET effective_end_date=?,status='ARCHIVED',archived_at=NOW() WHERE school_id=? AND class_teacher_assignment_id=?", [oldEnd, schoolId, id]);
        const previous = await one(schoolId, id);
        const [result] = await connection.query(
            "INSERT INTO class_teacher_assignments(school_id,academic_year_id,class_id,section_id,primary_staff_id,co_staff_id,effective_start_date,effective_end_date,first_period_override_reason,created_by_user_id) VALUES(?,?,?,?,?,?,?,?,?,?)",
            [schoolId, next.academic_year_id, next.class_id, next.section_id, next.primary_staff_id, next.co_staff_id || null, next.effective_start_date, next.effective_end_date || null, next.first_period_override_reason || null, actorUserId]
        );
        const assignment = await one(schoolId, result.insertId);
        await writeHistory(connection, schoolId, id, "REASSIGNED", actorUserId, before, previous, data.reason || null);
        await writeHistory(connection, schoolId, result.insertId, "REASSIGNMENT_CREATED", actorUserId, null, assignment, data.reason || null);
        await connection.commit();
        return { assignment, before, previous, preference };
    } catch (error) { await connection.rollback(); return { error: error.code === "ER_DUP_ENTRY" ? "This Section already has an active Primary Class Teacher" : "Unable to reassign Class Teacher", status: error.code === "ER_DUP_ENTRY" ? 409 : 500 }; }
};

const setStatus = async (schoolId, id, status, actorUserId) => {
    const before = await one(schoolId, id);
    if (!before) return { error: "Class Teacher assignment not found", status: 404 };
    if (before.status === status) return { error: `Assignment is already ${status.toLowerCase()}`, status: 409 };
    if (status === "ACTIVE") {
        const error = await validateReferences(schoolId, before, id);
        if (error) return { error };
    }
    try {
        await db.promise().query("UPDATE class_teacher_assignments SET status=?,archived_at=? WHERE school_id=? AND class_teacher_assignment_id=?", [status, status === "ARCHIVED" ? new Date() : null, schoolId, id]);
        const assignment = await one(schoolId, id);
        await writeHistory(db.promise(), schoolId, id, status === "ARCHIVED" ? "ARCHIVED" : "RESTORED", actorUserId, before, assignment);
        return { assignment, before };
    } catch (error) { return { error: error.code === "ER_DUP_ENTRY" ? "This Section already has an active Primary Class Teacher" : "Unable to update Class Teacher assignment", status: error.code === "ER_DUP_ENTRY" ? 409 : 500 }; }
};

const resolve = async (schoolId, sectionId, date) => {
    const [rows] = await db.promise().query(`${baseSelect} WHERE a.school_id=? AND a.section_id=? AND a.status='ACTIVE' AND a.effective_start_date<=? AND (a.effective_end_date IS NULL OR a.effective_end_date>=?) ORDER BY a.effective_start_date DESC LIMIT 1`, [schoolId, sectionId, date, date]);
    return rows[0] || null;
};

const updateSettings = async (schoolId, data) => {
    await db.promise().query("UPDATE schools SET class_teacher_multi_section_allowed=?,prefer_class_teacher_first_teaching_period=? WHERE school_id=?", [Boolean(data.class_teacher_multi_section_allowed), Boolean(data.prefer_class_teacher_first_teaching_period), schoolId]);
    return settings(schoolId);
};

module.exports = { one, settings, list, create, update, reassign, setStatus, resolve, firstTeachingPeriodPreference, updateSettings };
