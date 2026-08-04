const db = require("../config/database");
const dateKey = (value) => value instanceof Date ? value.toISOString().slice(0, 10) : String(value || "").slice(0, 10);

const base = `SELECT s.*,ay.academic_year,c.class_name,cs.section_name,p.period_name,p.start_time,
    sub.subject_name,CONCAT(o.first_name,' ',o.last_name) original_teacher_name,
    CONCAT(x.first_name,' ',x.last_name) substitute_teacher_name,
    rq.full_name requested_by_name,ap.full_name approved_by_name
    FROM teacher_substitutions s JOIN academic_years ay ON ay.academic_year_id=s.academic_year_id
    JOIN school_classes c ON c.class_id=s.class_id JOIN class_sections cs ON cs.section_id=s.section_id
    JOIN timetable_periods p ON p.period_id=s.period_id JOIN subjects sub ON sub.subject_id=s.subject_id
    JOIN staff o ON o.staff_id=s.original_staff_id JOIN staff x ON x.staff_id=s.substitute_staff_id
    LEFT JOIN users rq ON rq.user_id=s.requested_by_user_id LEFT JOIN users ap ON ap.user_id=s.approved_by_user_id`;
const one = async (schoolId, id) => { const [rows] = await db.promise().query(`${base} WHERE s.school_id=? AND s.substitution_id=?`, [schoolId, id]); return rows[0] || null; };
const getHistory = async (schoolId, id) => { const [rows] = await db.promise().query("SELECT h.*,u.full_name actor_name FROM teacher_substitution_history h LEFT JOIN users u ON u.user_id=h.actor_user_id WHERE h.school_id=? AND h.substitution_id=? ORDER BY h.created_at ASC", [schoolId, id]); return rows; };
const history = async (connection, schoolId, id, action, actor, before, after, reason = null) => connection.query("INSERT INTO teacher_substitution_history(substitution_id,school_id,action,actor_user_id,reason,before_data,after_data) VALUES(?,?,?,?,?,?,?)", [id, schoolId, action, actor, reason, before ? JSON.stringify(before) : null, after ? JSON.stringify(after) : null]);
const list = async (schoolId, q = {}) => {
    const where = ["s.school_id=?"], values = [schoolId];
    for (const key of ["academic_year_id", "class_id", "section_id", "original_staff_id", "substitute_staff_id", "status", "reason"]) if (q[key]) { where.push(`s.${key}=?`); values.push(q[key]); }
    if (q.date) { where.push("s.substitution_date=?"); values.push(q.date); } else { if (q.date_from) { where.push("s.substitution_date>=?"); values.push(q.date_from); } if (q.date_to) { where.push("s.substitution_date<=?"); values.push(q.date_to); } }
    if (q.search) { where.push("(c.class_name LIKE ? OR cs.section_name LIKE ? OR o.first_name LIKE ? OR o.last_name LIKE ? OR x.first_name LIKE ? OR x.last_name LIKE ?)"); values.push(...Array(6).fill(`%${q.search}%`)); }
    const [rows] = await db.promise().query(`${base} WHERE ${where.join(" AND ")} ORDER BY s.substitution_date DESC,p.start_time`, values); return rows;
};
const publishedEntries = async (schoolId, date, classId, sectionId) => {
    const day = new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }).toUpperCase();
    const [rows] = await db.promise().query(`SELECT e.timetable_entry_id,e.timetable_version_id,e.period_id,e.subject_id,e.staff_id,p.period_name,p.start_time,p.period_type,sub.subject_name,CONCAT(st.first_name,' ',st.last_name) teacher_name
        FROM timetable_entries e JOIN timetable_versions v ON v.timetable_version_id=e.timetable_version_id
        JOIN timetable_periods p ON p.period_id=e.period_id JOIN subjects sub ON sub.subject_id=e.subject_id JOIN staff st ON st.staff_id=e.staff_id
        WHERE e.school_id=? AND v.school_id=? AND v.status='PUBLISHED' AND v.class_id=? AND v.section_id=? AND e.day_of_week=? AND p.period_type='TEACHING' ORDER BY p.start_time,p.display_order`, [schoolId, schoolId, classId, sectionId, day]);
    return rows;
};
const entryScope = async (schoolId, entryId) => {
    const [[row]] = await db.promise().query(`SELECT e.*,v.academic_year_id,v.class_id,v.section_id,v.status version_status,p.period_type FROM timetable_entries e JOIN timetable_versions v ON v.timetable_version_id=e.timetable_version_id JOIN timetable_periods p ON p.period_id=e.period_id WHERE e.school_id=? AND v.school_id=? AND e.timetable_entry_id=?`, [schoolId, schoolId, entryId]);
    return row || null;
};
const eligible = async (schoolId, entryId, date) => {
    const entry = await entryScope(schoolId, entryId); if (!entry || entry.version_status !== "PUBLISHED" || entry.period_type !== "TEACHING") return { entry, teachers: [] };
    const day = new Date(`${date}T00:00:00`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }).toUpperCase();
    const [teachers] = await db.promise().query(`SELECT st.staff_id,CONCAT(st.first_name,' ',st.last_name) teacher_name,
        EXISTS(SELECT 1 FROM teacher_teaching_assignments a WHERE a.school_id=? AND a.staff_id=st.staff_id AND a.status='ACTIVE' AND a.academic_year_id=? AND a.subject_id=? AND a.class_id=? AND (a.section_id IS NULL OR a.section_id=?)) AS is_eligible,
        EXISTS(SELECT 1 FROM timetable_entries e JOIN timetable_versions v ON v.timetable_version_id=e.timetable_version_id WHERE e.school_id=? AND v.status='PUBLISHED' AND e.day_of_week=? AND e.period_id=? AND e.staff_id=st.staff_id) AS timetable_conflict,
        EXISTS(SELECT 1 FROM teacher_substitutions s WHERE s.school_id=? AND s.substitution_date=? AND s.period_id=? AND s.substitute_staff_id=st.staff_id AND s.status='APPROVED') AS substitution_conflict
        FROM staff st WHERE st.school_id=? AND st.employment_status='ACTIVE' ORDER BY is_eligible DESC,teacher_name`, [schoolId, entry.academic_year_id, entry.subject_id, entry.class_id, entry.section_id, schoolId, day, entry.period_id, schoolId, date, entry.period_id, schoolId]);
    return { entry, teachers: teachers.map((teacher) => ({ ...teacher, available: Boolean(teacher.is_eligible) && !teacher.timetable_conflict && !teacher.substitution_conflict })) };
};
const validate = async (schoolId, data, allowOverride) => {
    if (!data.substitution_date || !data.timetable_entry_id || !data.substitute_staff_id || !data.reason) return { error: "Date, timetable entry, substitute teacher, and reason are required" };
    if (data.reason === "CUSTOM" && !data.notes?.trim()) return { error: "Notes are required when the reason is Custom" };
    const check = await eligible(schoolId, data.timetable_entry_id, data.substitution_date); const entry = check.entry;
    if (!entry || entry.version_status !== "PUBLISHED") return { error: "A substitution must reference an existing Published timetable entry" };
    if (entry.period_type !== "TEACHING" || !entry.subject_id || !entry.staff_id) return { error: "Substitutions are allowed only for teaching periods" };
    const candidate = check.teachers.find((teacher) => String(teacher.staff_id) === String(data.substitute_staff_id));
    if (!candidate) return { error: "Substitute Teacher must be active staff in this school" };
    if (String(entry.staff_id) === String(candidate.staff_id)) return { error: "Original Teacher cannot be selected as Substitute Teacher" };
    const unavailable = !candidate.available;
    if (unavailable && (!allowOverride || !data.eligibility_override_reason?.trim())) return { error: "Selected substitute is not eligible and available. An authorized override reason is required", eligibility: candidate };
    const [[duplicate]] = await db.promise().query("SELECT substitution_id FROM teacher_substitutions WHERE school_id=? AND substitution_date=? AND timetable_entry_id=? AND status IN ('DRAFT','PENDING_APPROVAL','APPROVED') LIMIT 1", [schoolId, data.substitution_date, entry.timetable_entry_id]);
    if (duplicate && String(duplicate.substitution_id) !== String(data.substitution_id || "")) return { error: "An active substitution already exists for this timetable entry and date" };
    return { entry, candidate, override: unavailable };
};
const save = async (schoolId, data, actor, allowOverride, id = null) => {
    const before = id && await one(schoolId, id); if (id && !before) return { error: "Substitution not found", status: 404 }; if (before && before.status !== "DRAFT") return { error: "Only Draft substitutions may be edited", status: 409 };
    const checked = await validate(schoolId, { ...data, substitution_id: id }, allowOverride); if (checked.error) return checked;
    const entry = checked.entry; const c = db.promise(); let substitutionId = id;
    try {
        if (id) await c.query("UPDATE teacher_substitutions SET substitution_date=?,timetable_version_id=?,timetable_entry_id=?,academic_year_id=?,class_id=?,section_id=?,period_id=?,subject_id=?,original_staff_id=?,substitute_staff_id=?,reason=?,notes=?,eligibility_override_reason=? WHERE school_id=? AND substitution_id=?", [data.substitution_date,entry.timetable_version_id,entry.timetable_entry_id,entry.academic_year_id,entry.class_id,entry.section_id,entry.period_id,entry.subject_id,entry.staff_id,data.substitute_staff_id,data.reason,data.notes||null,data.eligibility_override_reason||null,schoolId,id]);
        else { const [result] = await c.query("INSERT INTO teacher_substitutions(school_id,substitution_date,timetable_version_id,timetable_entry_id,academic_year_id,class_id,section_id,period_id,subject_id,original_staff_id,substitute_staff_id,reason,notes,eligibility_override_reason,requested_by_user_id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)", [schoolId,data.substitution_date,entry.timetable_version_id,entry.timetable_entry_id,entry.academic_year_id,entry.class_id,entry.section_id,entry.period_id,entry.subject_id,entry.staff_id,data.substitute_staff_id,data.reason,data.notes||null,data.eligibility_override_reason||null,actor]); substitutionId = result.insertId; }
        const after = await one(schoolId, substitutionId); await history(c, schoolId, substitutionId, checked.override ? "ELIGIBILITY_OVERRIDE" : before ? "UPDATED" : "CREATED", actor, before, after, data.eligibility_override_reason || null); return { substitution: after, before, override: checked.override };
    } catch (error) { return { error: error.code === "ER_DUP_ENTRY" ? "An active substitution already exists for this timetable entry and date" : "Unable to save substitution", status: error.code === "ER_DUP_ENTRY" ? 409 : 500 }; }
};
const transition = async (schoolId, id, action, actor, note = null) => {
    const before = await one(schoolId, id); if (!before) return { error: "Substitution not found", status: 404 };
    const expected = { submit: ["DRAFT", "PENDING_APPROVAL"], approve: ["PENDING_APPROVAL", "APPROVED"], reject: ["PENDING_APPROVAL", "REJECTED"], cancel: [["DRAFT", "PENDING_APPROVAL", "APPROVED"], "CANCELLED"], complete: ["APPROVED", "COMPLETED"] }[action];
    const allowed = Array.isArray(expected[0]) ? expected[0] : [expected[0]]; const next = expected[1]; if (!allowed.includes(before.status)) return { error: `This substitution cannot be ${action}ed from ${before.status}`, status: 409 };
    if (action === "approve") { const checked = await validate(schoolId, { ...before, substitution_date: dateKey(before.substitution_date), timetable_entry_id: before.timetable_entry_id, substitute_staff_id: before.substitute_staff_id, reason: before.reason, notes: before.notes, eligibility_override_reason: before.eligibility_override_reason, substitution_id: id }, Boolean(before.eligibility_override_reason)); if (checked.error) return checked; }
    await db.promise().query("UPDATE teacher_substitutions SET status=?,approved_by_user_id=?,approved_at=? WHERE school_id=? AND substitution_id=?", [next, action === "approve" ? actor : before.approved_by_user_id, action === "approve" ? new Date() : before.approved_at, schoolId, id]); const after = await one(schoolId, id); await history(db.promise(), schoolId, id, action.toUpperCase(), actor, before, after, note); return { substitution: after, before };
};
const resolve = async (schoolId, entryId, date) => { const entry = await entryScope(schoolId, entryId); if (!entry || entry.version_status !== "PUBLISHED") return null; const [[sub]] = await db.promise().query("SELECT substitution_id,status,substitute_staff_id FROM teacher_substitutions WHERE school_id=? AND substitution_date=? AND timetable_entry_id=? AND status='APPROVED'", [schoolId, date, entryId]); const staffId = sub?.substitute_staff_id || entry.staff_id; const [[teacher]] = await db.promise().query("SELECT staff_id,CONCAT(first_name,' ',last_name) teacher_name FROM staff WHERE school_id=? AND staff_id=?", [schoolId, staffId]); return { timetable_entry_id: entryId, original_staff_id: entry.staff_id, effective_staff_id: staffId, original_teacher: entry.staff_id, effective_teacher: teacher, substituted: Boolean(sub), substitution_id: sub?.substitution_id || null, substitution_status: sub?.status || null, class_id: entry.class_id, section_id: entry.section_id, subject_id: entry.subject_id, period_id: entry.period_id }; };
module.exports = { one, getHistory, list, publishedEntries, eligible, save, transition, resolve };
