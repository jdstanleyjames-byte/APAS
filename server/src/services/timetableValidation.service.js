const db = require("../config/database");

const conflict = (type, entry, version, message, extra = {}) => ({
    conflict_type: type,
    blocking: true,
    day: entry?.day_of_week || null,
    period: entry?.period_name || entry?.period_id || null,
    class: version?.class_id || null,
    section: version?.section_id || null,
    subject: entry?.subject_id || null,
    teacher: entry?.staff_id || null,
    room: entry?.room || null,
    conflicting_version: null,
    conflicting_entry_id: null,
    message,
    ...extra
});

const recordIsActive = (record, statusColumn = "status") => record?.[statusColumn] === "ACTIVE";

async function resolveReference(connection, { schoolId, version, entry, table, idColumn, id, conflictType, label, statusColumn = "status", columns = [] }) {
    const selectedColumns = [idColumn, statusColumn, ...columns].join(", ");
    const [[sameTenantRecord]] = await connection.query(
        `SELECT ${selectedColumns} FROM ${table} WHERE school_id=? AND ${idColumn}=?`,
        [schoolId, id]
    );

    if (!sameTenantRecord) {
        const [[existence]] = await connection.query(
            `SELECT EXISTS(SELECT 1 FROM ${table} WHERE ${idColumn}=?) AS exists_any_tenant`,
            [id]
        );
        if (existence?.exists_any_tenant ?? existence?.exists) {
            return {
                record: null,
                conflict: conflict("CROSS_TENANT_REFERENCE", entry, version, `${label} reference is not available for this school.`)
            };
        }
        return { record: null, conflict: conflict(conflictType, entry, version, `${label} is missing or unavailable.`) };
    }

    if (!recordIsActive(sameTenantRecord, statusColumn)) {
        return { record: sameTenantRecord, conflict: conflict(conflictType, entry, version, `${label} is inactive or archived.`) };
    }
    return { record: sameTenantRecord, conflict: null };
}

async function validateTeachingAssignment(connection, { schoolId, version, entry }) {
    if (!entry.staff_id || !entry.subject_id) return [];

    const [assignments] = await connection.query(
        `SELECT assignment_id, section_id, status
         FROM teacher_teaching_assignments
         WHERE school_id=? AND staff_id=? AND subject_id=? AND class_id=? AND academic_year_id=?
           AND (section_id IS NULL OR section_id=?)`,
        [schoolId, entry.staff_id, entry.subject_id, version.class_id, version.academic_year_id, version.section_id]
    );
    if (assignments.some((assignment) => assignment.status === "ACTIVE")) return [];

    const [[existence]] = await connection.query(
        `SELECT EXISTS(
             SELECT 1 FROM teacher_teaching_assignments
             WHERE staff_id=? AND subject_id=? AND class_id=? AND academic_year_id=?
               AND (section_id IS NULL OR section_id=?)
         ) AS exists_any_tenant`,
        [entry.staff_id, entry.subject_id, version.class_id, version.academic_year_id, version.section_id]
    );
    if (existence?.exists_any_tenant ?? existence?.exists) {
        return [conflict("CROSS_TENANT_REFERENCE", entry, version, "Teaching assignment reference is not available for this school.")];
    }
    return [conflict("TEACHER_NOT_ELIGIBLE", entry, version, "Teacher does not have an active teaching assignment for this class, section, subject, and academic year.")];
}

async function validateDraftReferences(connection, { schoolId, version, entry }) {
    const conflicts = [];
    const references = [
        { table: "academic_years", idColumn: "academic_year_id", id: version.academic_year_id, conflictType: "INVALID_ACADEMIC_YEAR", label: "Academic year" },
        { table: "school_classes", idColumn: "class_id", id: version.class_id, conflictType: "INACTIVE_CLASS", label: "Class" },
        { table: "class_sections", idColumn: "section_id", id: version.section_id, conflictType: "INACTIVE_SECTION", label: "Section" },
        { table: "timetable_periods", idColumn: "period_id", id: entry.period_id, conflictType: "INACTIVE_PERIOD", label: "Timetable period", columns: ["period_type"] },
        { table: "staff", idColumn: "staff_id", id: entry.staff_id, conflictType: "INACTIVE_TEACHER", label: "Teacher", statusColumn: "employment_status" },
        { table: "subjects", idColumn: "subject_id", id: entry.subject_id, conflictType: "INACTIVE_SUBJECT", label: "Subject" }
    ];

    let sectionIsUsable = true;
    let periodRecord = null;
    for (const reference of references) {
        if (!reference.id) continue;
        const result = await resolveReference(connection, { schoolId, version, entry, ...reference });
        if (result.conflict) {
            conflicts.push(result.conflict);
            if (reference.idColumn === "section_id") sectionIsUsable = false;
        }
        if (reference.idColumn === "period_id") periodRecord = result.record;
    }

    if (sectionIsUsable) {
        const [[relationship]] = await connection.query(
            `SELECT 1 FROM class_sections
             WHERE school_id=? AND section_id=? AND class_id=? AND academic_year_id=?`,
            [schoolId, version.section_id, version.class_id, version.academic_year_id]
        );
        if (!relationship) conflicts.push(conflict("INACTIVE_SECTION", entry, version, "Section is not available for the selected class and academic year."));
    }

    if (periodRecord) {
        const [[applicable]] = await connection.query(
            "SELECT 1 FROM timetable_period_days WHERE school_id=? AND period_id=? AND day_of_week=?",
            [schoolId, entry.period_id, entry.day_of_week]
        );
        if (!applicable) conflicts.push(conflict("PERIOD_NOT_APPLICABLE_TO_DAY", entry, version, "Timetable period does not apply to the selected working day."));
        if (periodRecord.period_type !== "TEACHING" && (entry.subject_id || entry.staff_id)) {
            conflicts.push(conflict("NON_TEACHING_PERIOD_ASSIGNMENT", entry, version, "Non-teaching periods cannot contain a subject or teacher assignment."));
        }
    }

    conflicts.push(...await validateTeachingAssignment(connection, { schoolId, version, entry }));
    return conflicts;
}

async function validateTimetable({ schoolId, versionId, proposedEntry = null }) {
    const connection = db.promise();
    const [[version]] = await connection.query(
        "SELECT * FROM timetable_versions WHERE school_id=? AND timetable_version_id=?", [schoolId, versionId]
    );
    if (!version) {
        return { valid: false, conflicts: [conflict("CROSS_TENANT_REFERENCE", null, null, "Timetable version does not belong to this school")] };
    }
    const [savedEntries] = await connection.query(
        `SELECT e.*, p.period_name, p.period_type FROM timetable_entries e
         JOIN timetable_periods p ON p.period_id=e.period_id WHERE e.school_id=? AND e.timetable_version_id=?`,
        [schoolId, versionId]
    );
    const entries = proposedEntry
        ? [...savedEntries.filter((entry) => entry.timetable_entry_id !== proposedEntry.timetable_entry_id), proposedEntry]
        : savedEntries;
    const conflicts = [];

    for (const entry of entries) {
        // Historical versions are readable; reference validity is enforced only while editing drafts.
        if (version.status && version.status !== "DRAFT") continue;
        conflicts.push(...await validateDraftReferences(connection, { schoolId, version, entry }));

        const normalizedRoom = String(entry.room || "").trim().replace(/\s+/g, " ").toLowerCase();
        if (normalizedRoom) {
            const [roomMatches] = await connection.query(
                `SELECT e.timetable_entry_id, e.timetable_version_id FROM timetable_entries e
                 JOIN timetable_versions v ON v.timetable_version_id=e.timetable_version_id
                 WHERE e.school_id=? AND v.school_id=? AND v.academic_year_id=?
                   AND v.status IN ('DRAFT','PUBLISHED') AND e.day_of_week=? AND e.period_id=?
                   AND LOWER(TRIM(REGEXP_REPLACE(e.room, '\\s+', ' ')))=? AND e.timetable_entry_id<>?`,
                [schoolId, schoolId, version.academic_year_id, entry.day_of_week, entry.period_id, normalizedRoom, entry.timetable_entry_id || 0]
            );
            for (const match of roomMatches) conflicts.push(conflict("ROOM_DOUBLE_BOOKED", entry, version, "This room is already in use by another active timetable entry at this day and period.", { conflicting_version: match.timetable_version_id, conflicting_entry_id: match.timetable_entry_id }));
        }

        const [classSectionMatches] = await connection.query(
            `SELECT e.timetable_entry_id, e.timetable_version_id FROM timetable_entries e
             JOIN timetable_versions v ON v.timetable_version_id=e.timetable_version_id
             WHERE e.school_id=? AND v.school_id=? AND v.academic_year_id=?
               AND v.class_id=? AND v.section_id=? AND v.status IN ('DRAFT','PUBLISHED')
               AND e.day_of_week=? AND e.period_id=? AND e.timetable_entry_id<>?`,
            [schoolId, schoolId, version.academic_year_id, version.class_id, version.section_id, entry.day_of_week, entry.period_id, entry.timetable_entry_id || 0]
        );
        for (const match of classSectionMatches) conflicts.push(conflict("CLASS_SECTION_DOUBLE_BOOKED", entry, version, "This class and section already has an active timetable entry at this day and period.", { conflicting_version: match.timetable_version_id, conflicting_entry_id: match.timetable_entry_id }));

        if (!entry.staff_id) continue;
        // Draft and Published versions are active scheduling data; Archived versions are historical and ignored.
        const [matches] = await connection.query(
            `SELECT e.timetable_entry_id, e.timetable_version_id FROM timetable_entries e
             JOIN timetable_versions v ON v.timetable_version_id=e.timetable_version_id
             WHERE e.school_id=? AND v.school_id=? AND v.academic_year_id=?
               AND v.status IN ('DRAFT','PUBLISHED') AND e.day_of_week=? AND e.period_id=?
               AND e.staff_id=? AND e.timetable_entry_id<>?`,
            [schoolId, schoolId, version.academic_year_id, entry.day_of_week, entry.period_id, entry.staff_id, entry.timetable_entry_id || 0]
        );
        for (const match of matches) conflicts.push(conflict("TEACHER_DOUBLE_BOOKED", entry, version, "Teacher is already assigned to another active timetable entry at this day and period.", { conflicting_version: match.timetable_version_id, conflicting_entry_id: match.timetable_entry_id }));
    }
    return { valid: conflicts.length === 0, conflicts };
}

module.exports = { validateTimetable };
