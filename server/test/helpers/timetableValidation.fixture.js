const version = { timetable_version_id: 1, school_id: 1, academic_year_id: 1, class_id: 1, section_id: 1 };
const entry = { timetable_entry_id: 1, school_id: 1, day_of_week: "MONDAY", period_id: 1, period_name: "Period 1", staff_id: 9, subject_id: 1 };
const withOverrides = (value, overrides = {}) => ({ ...value, ...overrides });

const validTenant = (overrides) => withOverrides({ school_id: 1 }, overrides);
const validTimetableVersion = (overrides) => withOverrides(version, overrides);
const validAcademicYear = (overrides) => withOverrides({ academic_year_id: 1, school_id: 1, status: "ACTIVE" }, overrides);
const validClass = (overrides) => withOverrides({ class_id: 1, school_id: 1, status: "ACTIVE" }, overrides);
const validSection = (overrides) => withOverrides({ section_id: 1, school_id: 1, class_id: 1, academic_year_id: 1, status: "ACTIVE" }, overrides);
const validSubject = (overrides) => withOverrides({ subject_id: 1, school_id: 1, status: "ACTIVE" }, overrides);
const validTeacher = (overrides) => withOverrides({ staff_id: 9, school_id: 1, employment_status: "ACTIVE" }, overrides);
const validTeachingPeriod = (overrides) => withOverrides({ period_id: 1, school_id: 1, status: "ACTIVE", period_type: "TEACHING" }, overrides);
const validTeachingAssignment = (overrides) => withOverrides({ assignment_id: 1, school_id: 1, staff_id: 9, subject_id: 1, class_id: 1, academic_year_id: 1, section_id: null, status: "ACTIVE" }, overrides);
const draftVersion = (overrides) => validTimetableVersion({ status: "DRAFT", ...overrides });
const publishedVersion = (overrides) => validTimetableVersion({ status: "PUBLISHED", ...overrides });
const archivedVersion = (overrides) => validTimetableVersion({ status: "ARCHIVED", ...overrides });
const teacherConflictEntry = (overrides) => withOverrides(entry, overrides);
const classSectionConflictEntry = (overrides) => withOverrides(entry, overrides);
const roomConflictEntry = (overrides) => withOverrides(entry, { room: "Room 101", ...overrides });

const referenceState = (overrides = {}) => ({
    academicYear: { mode: "active", ...(overrides.academicYear || {}) },
    class: { mode: "active", ...(overrides.class || {}) },
    section: { mode: "active", matchesClass: true, matchesAcademicYear: true, ...(overrides.section || {}) },
    teacher: { mode: "active", ...(overrides.teacher || {}) },
    subject: { mode: "active", ...(overrides.subject || {}) },
    period: { mode: "active", periodType: "TEACHING", applicableDays: ["MONDAY", "TUESDAY"], ...(overrides.period || {}) },
    teachingAssignment: { mode: "active", sectionScope: "classWide", ...(overrides.teachingAssignment || {}) }
});

const normalizeSql = (sql) => String(sql).replace(/\s+/g, " ").replace(/\(\s+/g, "(").trim().toLowerCase();
const rows = (records) => [records, []];
const requireParams = (label, params, count) => {
    if (!Array.isArray(params) || params.length !== count || params.some((value) => value === undefined || value === null)) {
        throw new Error(`${label} requires exactly ${count} parameter(s) in the documented order`);
    }
};
const requireTenant = (label, schoolId, expectedSchoolId) => {
    if (schoolId === undefined || schoolId === null) throw new Error(`Tenant scope missing for ${label}`);
    if (expectedSchoolId !== undefined && schoolId !== expectedSchoolId) throw new Error(`Tenant scope mismatch for ${label}`);
};
const statusFor = (mode) => ({ archived: "ARCHIVED", inactive: "INACTIVE", resigned: "RESIGNED", retired: "RETIRED" }[mode] || "ACTIVE");
const recordForMode = (factory, state, idKey, id, schoolId, statusColumn = "status", extra = {}) => {
    if (state.mode === "missing" || state.mode === "crossTenant") return [];
    return [factory({ [idKey]: id, school_id: schoolId, [statusColumn]: statusFor(state.mode), ...extra })];
};
const existsForMode = (state) => state.mode !== "missing";

const createQueryRouter = (options = {}) => async (sql, params = []) => {
    const intent = normalizeSql(sql);
    const states = referenceState(options.referenceState);
    const configuredSchoolId = options.schoolId ?? 1;
    let result;
    let label;

    const existenceTable = [
        ["academic_years", "academic year", states.academicYear], ["school_classes", "class", states.class],
        ["class_sections", "section", states.section], ["staff", "teacher", states.teacher],
        ["subjects", "subject", states.subject], ["timetable_periods", "timetable period", states.period],
        ["teacher_teaching_assignments", "teaching assignment", states.teachingAssignment]
    ].find(([table]) => intent.includes(`exists(select 1 from ${table}`));

    if (existenceTable) {
        requireParams(`${existenceTable[1]} existence lookup`, params, existenceTable[0] === "teacher_teaching_assignments" ? 5 : 1);
        label = `${existenceTable[1]} existence lookup`;
        const exists = existenceTable[0] === "teacher_teaching_assignments"
            ? existenceTable[2].mode === "crossTenant"
            : existsForMode(existenceTable[2]);
        result = rows([{ exists }]);
    } else if (intent.includes("from timetable_versions where")) {
        requireParams("Timetable version lookup", params, 2); requireTenant("timetable version lookup", params[0], configuredSchoolId);
        label = "version lookup"; result = options.invalidResult ?? rows([options.version ?? version]);
    } else if (intent.includes("join timetable_periods")) {
        requireParams("Timetable entry lookup", params, 2); requireTenant("timetable entry lookup", params[0], configuredSchoolId);
        label = "entry lookup"; result = rows(options.entries ?? [entry]);
    } else if (intent.includes("regexp_replace")) {
        requireParams("Room conflict lookup", params, 7); requireTenant("room conflict lookup", params[0], configuredSchoolId);
        label = "room conflict lookup"; result = rows(options.roomMatches ?? []);
    } else if (intent.includes("v.class_id")) {
        requireParams("Class-section conflict lookup", params, 8); requireTenant("class-section conflict lookup", params[0], configuredSchoolId);
        label = "class-section conflict lookup"; result = rows(options.classMatches ?? []);
    } else if (intent.includes("join timetable_versions v")) {
        requireParams("Teacher conflict lookup", params, 7); requireTenant("teacher conflict lookup", params[0], configuredSchoolId);
        label = "teacher conflict lookup"; result = rows(options.teacherMatches ?? []);
    } else if (intent.includes("from teacher_teaching_assignments")) {
        if (!Array.isArray(params) || params.length !== 6 || params.slice(0, 5).some((value) => value === undefined || value === null) || params[5] === undefined) {
            throw new Error("Teaching assignment lookup requires school_id, staff_id, subject_id, class_id, academic_year_id, then optional section_id");
        }
        requireTenant("teaching assignment lookup", params[0], configuredSchoolId);
        label = "teaching assignment lookup";
        const assignment = recordForMode(validTeachingAssignment, states.teachingAssignment, "assignment_id", 1, params[0], "status", {
            staff_id: params[1], subject_id: params[2], class_id: params[3], academic_year_id: params[4],
            section_id: states.teachingAssignment.sectionScope === "classWide" ? null : states.teachingAssignment.sectionScope === "differentSection" ? params[5] + 1 : params[5]
        });
        const matchesSection = states.teachingAssignment.sectionScope !== "differentSection";
        result = rows(matchesSection ? assignment : []);
    } else if (intent.includes("from timetable_period_days")) {
        requireParams("Period day applicability lookup", params, 3); requireTenant("period day applicability lookup", params[0], configuredSchoolId);
        label = "period day applicability lookup";
        result = rows(states.period.applicableDays.includes(params[2]) ? [{ period_id: params[1], day_of_week: params[2] }] : []);
    } else if (intent.includes("from class_sections") && intent.includes("class_id") && intent.includes("academic_year_id")) {
        requireParams("Section relationship lookup", params, 4); requireTenant("section relationship lookup", params[0], configuredSchoolId);
        label = "section relationship lookup";
        const section = recordForMode(validSection, states.section, "section_id", params[1], params[0]);
        result = rows(states.section.matchesClass && states.section.matchesAcademicYear ? section : []);
    } else if (intent.includes("from academic_years")) {
        requireParams("Academic year lookup", params, 2); requireTenant("academic year lookup", params[0], configuredSchoolId);
        label = "academic year lookup"; result = rows(recordForMode(validAcademicYear, states.academicYear, "academic_year_id", params[1], params[0]));
    } else if (intent.includes("from school_classes")) {
        requireParams("Class lookup", params, 2); requireTenant("class lookup", params[0], configuredSchoolId);
        label = "class lookup"; result = rows(recordForMode(validClass, states.class, "class_id", params[1], params[0]));
    } else if (intent.includes("from class_sections")) {
        requireParams("Section lookup", params, 2); requireTenant("section lookup", params[0], configuredSchoolId);
        label = "section lookup"; result = rows(recordForMode(validSection, states.section, "section_id", params[1], params[0]));
    } else if (intent.includes("from timetable_periods")) {
        requireParams("Timetable period lookup", params, 2); requireTenant("timetable period lookup", params[0], configuredSchoolId);
        label = "timetable period lookup"; result = rows(recordForMode(validTeachingPeriod, states.period, "period_id", params[1], params[0], "status", { period_type: states.period.periodType }));
    } else if (intent.includes("from staff")) {
        requireParams("Teacher lookup", params, 2); requireTenant("teacher lookup", params[0], configuredSchoolId);
        label = "teacher lookup"; result = rows(recordForMode(validTeacher, states.teacher, "staff_id", params[1], params[0], "employment_status"));
    } else if (intent.includes("from subjects")) {
        requireParams("Subject lookup", params, 2); requireTenant("subject lookup", params[0], configuredSchoolId);
        label = "subject lookup"; result = rows(recordForMode(validSubject, states.subject, "subject_id", params[1], params[0]));
    } else {
        throw new Error(`Unexpected validation query: ${sql}`);
    }

    if (!Array.isArray(result) || !Array.isArray(result[0])) {
        throw new Error(`Invalid result shape from ${label}: expected [rows, metadata], received ${typeof result}`);
    }
    return result;
};

module.exports = {
    validTenant, validTimetableVersion, validAcademicYear, validClass, validSection, validSubject, validTeacher,
    validTeachingPeriod, validTeachingAssignment, draftVersion, publishedVersion, archivedVersion,
    teacherConflictEntry, classSectionConflictEntry, roomConflictEntry, validEntry: entry,
    referenceState, createQueryRouter
};
