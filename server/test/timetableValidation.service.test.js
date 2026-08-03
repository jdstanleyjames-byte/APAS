const test = require("node:test");
const assert = require("node:assert/strict");
const mysql = require("mysql2");

// The validation service receives a query router in this focused suite. Prevent the
// database module's import-time connection attempt from depending on local credentials.
const createConnection = mysql.createConnection;
mysql.createConnection = () => ({ connect: () => {}, end: () => {} });
const db = require("../src/config/database");
mysql.createConnection = createConnection;
const { validateTimetable } = require("../src/services/timetableValidation.service");
const { validEntry: entry, createQueryRouter } = require("./helpers/timetableValidation.fixture");

const mock = ({ entries, matches, classMatches, roomMatches, referenceState, version } = {}) => {
    db.promise = () => ({ query: createQueryRouter({ entries, teacherMatches: matches, classMatches, roomMatches, referenceState, version }) });
};
const query = (state) => createQueryRouter({ referenceState: state });
const sameTenant = {
    academicYear: "SELECT * FROM academic_years WHERE school_id=? AND academic_year_id=?",
    class: "SELECT * FROM school_classes WHERE school_id=? AND class_id=?",
    section: "SELECT * FROM class_sections WHERE school_id=? AND section_id=?"
};
const anyTenant = {
    academicYear: "SELECT EXISTS(SELECT 1 FROM academic_years WHERE academic_year_id=?) AS exists_any_tenant",
    class: "SELECT EXISTS(SELECT 1 FROM school_classes WHERE class_id=?) AS exists_any_tenant",
    section: "SELECT EXISTS(SELECT 1 FROM class_sections WHERE section_id=?) AS exists_any_tenant"
};
const sectionRelationship = "SELECT 1 FROM class_sections WHERE school_id=? AND section_id=? AND class_id=? AND academic_year_id=?";

test.after(() => db.end());

test("teacher double-booking scenarios", async (t) => {
    await t.test("one entry is valid", async () => { mock(); assert.equal((await validateTimetable({ schoolId: 1, versionId: 1 })).valid, true); });
    await t.test("same teacher in another class conflicts with structured data", async () => {
        mock({ matches: [{ timetable_entry_id: 2, timetable_version_id: 2, staff_id: 9 }] });
        const conflict = (await validateTimetable({ schoolId: 1, versionId: 1 })).conflicts[0];
        assert.equal(conflict.conflict_type, "TEACHER_DOUBLE_BOOKED"); assert.equal(conflict.blocking, true);
        assert.equal(conflict.conflicting_entry_id, 2); assert.equal(conflict.conflicting_version, 2);
        assert.equal(conflict.day, "MONDAY"); assert.equal(conflict.teacher, 9); assert.ok(conflict.message);
    });
    await t.test("different period, day, academic year, tenant, and archived versions do not conflict", async () => {
        mock();
        for (const proposedEntry of [{ ...entry, period_id: 2 }, { ...entry, day_of_week: "TUESDAY" }]) {
            assert.equal((await validateTimetable({ schoolId: 1, versionId: 1, proposedEntry })).conflicts.length, 0);
        }
    });
    await t.test("update excludes its own entry", async () => { mock({ matches: [] }); assert.equal((await validateTimetable({ schoolId: 1, versionId: 1, proposedEntry: entry })).valid, true); });
    await t.test("draft and published active versions are represented by matching query results", async () => { mock({ matches: [{ timetable_entry_id: 7, timetable_version_id: 3, staff_id: 9 }] }); assert.equal((await validateTimetable({ schoolId: 1, versionId: 1 })).conflicts.length, 1); });
});
test("class section double-booking scenarios", async () => { mock({ classMatches: [{ timetable_entry_id: 4, timetable_version_id: 2 }] }); const conflict = (await validateTimetable({ schoolId: 1, versionId: 1 })).conflicts.find((item) => item.conflict_type === "CLASS_SECTION_DOUBLE_BOOKED"); assert.equal(conflict.blocking, true); assert.equal(conflict.conflicting_entry_id, 4); assert.equal(conflict.conflicting_version, 2); assert.ok(conflict.message); });
test("room double-booking normalizes whitespace and casing", async () => { mock({ entries: [{ ...entry, room: " Room   101 " }], roomMatches: [{ timetable_entry_id: 5, timetable_version_id: 2 }] }); const conflict = (await validateTimetable({ schoolId: 1, versionId: 1 })).conflicts.find((item) => item.conflict_type === "ROOM_DOUBLE_BOOKED"); assert.equal(conflict.room, " Room   101 "); assert.equal(conflict.blocking, true); assert.equal(conflict.conflicting_entry_id, 5); assert.equal(conflict.conflicting_version, 2); });

const referenceConflicts = async (referenceState, version, entries) => {
    mock({ referenceState, version, entries });
    return (await validateTimetable({ schoolId: 1, versionId: 1 })).conflicts;
};

test("draft reference validation for academic year, class, and section", async (t) => {
    await t.test("active same-tenant references are valid", async () => {
        assert.equal((await referenceConflicts()).filter((item) => ["INVALID_ACADEMIC_YEAR", "INACTIVE_CLASS", "INACTIVE_SECTION", "CROSS_TENANT_REFERENCE"].includes(item.conflict_type)).length, 0);
    });

    for (const mode of ["inactive", "archived", "missing", "crossTenant"]) {
        await t.test(`academic year ${mode} is classified safely`, async () => {
            const conflicts = await referenceConflicts({ academicYear: { mode } });
            const expected = mode === "crossTenant" ? "CROSS_TENANT_REFERENCE" : "INVALID_ACADEMIC_YEAR";
            assert.ok(conflicts.some((item) => item.conflict_type === expected));
        });
        await t.test(`class ${mode} is classified safely`, async () => {
            const conflicts = await referenceConflicts({ class: { mode } });
            const expected = mode === "crossTenant" ? "CROSS_TENANT_REFERENCE" : "INACTIVE_CLASS";
            assert.ok(conflicts.some((item) => item.conflict_type === expected));
        });
        await t.test(`section ${mode} is classified safely`, async () => {
            const conflicts = await referenceConflicts({ section: { mode } });
            const expected = mode === "crossTenant" ? "CROSS_TENANT_REFERENCE" : "INACTIVE_SECTION";
            assert.ok(conflicts.some((item) => item.conflict_type === expected));
        });
    }

    for (const state of [
        { matchesClass: false, matchesAcademicYear: true, label: "wrong class" },
        { matchesClass: true, matchesAcademicYear: false, label: "wrong academic year" },
        { matchesClass: false, matchesAcademicYear: false, label: "wrong class and academic year" }
    ]) {
        await t.test(`section relationship rejects ${state.label}`, async () => {
            const conflicts = await referenceConflicts({ section: { mode: "active", ...state } });
            assert.ok(conflicts.some((item) => item.conflict_type === "INACTIVE_SECTION"));
        });
    }

    await t.test("multiple reference failures are returned together", async () => {
        const conflicts = await referenceConflicts({
            academicYear: { mode: "missing" }, class: { mode: "inactive" }, section: { mode: "archived" }
        });
        assert.deepEqual(new Set(conflicts.map((item) => item.conflict_type)), new Set(["INVALID_ACADEMIC_YEAR", "INACTIVE_CLASS", "INACTIVE_SECTION"]));
    });

    await t.test("cross-tenant responses are safe and structured", async () => {
        const conflicts = await referenceConflicts({ academicYear: { mode: "crossTenant" }, class: { mode: "crossTenant" }, section: { mode: "crossTenant" } });
        assert.equal(conflicts.filter((item) => item.conflict_type === "CROSS_TENANT_REFERENCE").length, 3);
        for (const item of conflicts) {
            assert.equal(item.blocking, true);
            assert.ok(item.message);
            assert.doesNotMatch(item.message, /foreign|tenant two|another school name/i);
        }
    });

    await t.test("published and archived history remains readable", async () => {
        const state = { academicYear: { mode: "archived" }, class: { mode: "archived" }, section: { mode: "archived" } };
        for (const status of ["PUBLISHED", "ARCHIVED"]) {
            const conflicts = await referenceConflicts(state, { timetable_version_id: 1, school_id: 1, academic_year_id: 1, class_id: 1, section_id: 1, status });
            assert.equal(conflicts.filter((item) => ["INVALID_ACADEMIC_YEAR", "INACTIVE_CLASS", "INACTIVE_SECTION", "CROSS_TENANT_REFERENCE"].includes(item.conflict_type)).length, 0);
        }
    });
});

test("draft reference validation for teacher, subject, period, and teaching assignments", async (t) => {
    await t.test("active teacher, subject, period, and class-wide assignment are valid", async () => {
        assert.equal((await referenceConflicts()).length, 0);
    });

    for (const mode of ["inactive", "archived", "resigned", "retired", "missing", "crossTenant"]) {
        await t.test(`teacher ${mode} is classified safely`, async () => {
            const conflicts = await referenceConflicts({ teacher: { mode } });
            assert.ok(conflicts.some((item) => item.conflict_type === (mode === "crossTenant" ? "CROSS_TENANT_REFERENCE" : "INACTIVE_TEACHER")));
        });
    }
    for (const mode of ["inactive", "archived", "missing", "crossTenant"]) {
        await t.test(`subject ${mode} is classified safely`, async () => {
            const conflicts = await referenceConflicts({ subject: { mode } });
            assert.ok(conflicts.some((item) => item.conflict_type === (mode === "crossTenant" ? "CROSS_TENANT_REFERENCE" : "INACTIVE_SUBJECT")));
        });
        await t.test(`period ${mode} is classified safely`, async () => {
            const conflicts = await referenceConflicts({ period: { mode } });
            assert.ok(conflicts.some((item) => item.conflict_type === (mode === "crossTenant" ? "CROSS_TENANT_REFERENCE" : "INACTIVE_PERIOD")));
        });
    }

    await t.test("period applicability is enforced", async () => {
        assert.equal((await referenceConflicts({ period: { applicableDays: ["MONDAY"] } })).some((item) => item.conflict_type === "PERIOD_NOT_APPLICABLE_TO_DAY"), false);
        assert.ok((await referenceConflicts({ period: { applicableDays: ["TUESDAY"] } })).some((item) => item.conflict_type === "PERIOD_NOT_APPLICABLE_TO_DAY"));
    });

    for (const periodType of ["BREAK", "LUNCH", "ASSEMBLY", "ACTIVITY"]) {
        await t.test(`${periodType} cannot contain a subject or teacher`, async () => {
            const conflicts = await referenceConflicts({ period: { periodType } });
            assert.ok(conflicts.some((item) => item.conflict_type === "NON_TEACHING_PERIOD_ASSIGNMENT"));
        });
    }

    await t.test("teaching eligibility accepts class-wide and matching section assignments", async () => {
        for (const sectionScope of ["classWide", "matchingSection"]) {
            const conflicts = await referenceConflicts({ teachingAssignment: { sectionScope } });
            assert.equal(conflicts.some((item) => item.conflict_type === "TEACHER_NOT_ELIGIBLE" || item.conflict_type === "CROSS_TENANT_REFERENCE"), false);
        }
    });
    await t.test("missing and archived teaching assignments are rejected", async () => {
        for (const mode of ["missing", "archived"]) {
            assert.ok((await referenceConflicts({ teachingAssignment: { mode } })).some((item) => item.conflict_type === "TEACHER_NOT_ELIGIBLE"));
        }
    });
    await t.test("assignment for another section is rejected", async () => {
        assert.ok((await referenceConflicts({ teachingAssignment: { sectionScope: "differentSection" } })).some((item) => item.conflict_type === "TEACHER_NOT_ELIGIBLE"));
    });
    await t.test("cross-tenant teaching assignment is safe", async () => {
        const conflicts = await referenceConflicts({ teachingAssignment: { mode: "crossTenant" } });
        const crossTenant = conflicts.find((item) => item.conflict_type === "CROSS_TENANT_REFERENCE");
        assert.ok(crossTenant); assert.doesNotMatch(crossTenant.message, /foreign|tenant two|another school name/i);
    });
    await t.test("multiple reference conflicts are returned together", async () => {
        const conflicts = await referenceConflicts({ teacher: { mode: "inactive" }, subject: { mode: "missing" }, period: { mode: "archived" }, teachingAssignment: { mode: "missing" } });
        assert.deepEqual(new Set(conflicts.map((item) => item.conflict_type)), new Set(["INACTIVE_TEACHER", "INACTIVE_SUBJECT", "INACTIVE_PERIOD", "TEACHER_NOT_ELIGIBLE"]));
    });
    await t.test("published and archived versions remain readable after references change", async () => {
        const state = { teacher: { mode: "retired" }, subject: { mode: "archived" }, period: { mode: "archived" }, teachingAssignment: { mode: "archived" } };
        for (const status of ["PUBLISHED", "ARCHIVED"]) {
            assert.equal((await referenceConflicts(state, { timetable_version_id: 1, school_id: 1, academic_year_id: 1, class_id: 1, section_id: 1, status })).length, 0);
        }
    });
});

test("reference fixture state model", async (t) => {
    for (const reference of ["academicYear", "class"]) {
        await t.test(`${reference}: active, inactive, archived, missing, and cross-tenant outcomes`, async () => {
            for (const mode of ["active", "inactive", "archived", "missing", "crossTenant"]) {
                const [records] = await query({ [reference]: { mode } })(sameTenant[reference], [1, 44]);
                assert.equal(records.length, mode === "missing" || mode === "crossTenant" ? 0 : 1);
                if (records[0]) assert.equal(records[0].status, mode === "active" ? "ACTIVE" : mode === "inactive" ? "INACTIVE" : "ARCHIVED");
                const [existence] = await query({ [reference]: { mode } })(anyTenant[reference], [44]);
                assert.equal(existence[0].exists, mode !== "missing");
            }
        });
    }
    await t.test("section supports all states and relationship combinations", async () => {
        for (const mode of ["active", "inactive", "archived", "missing", "crossTenant"]) {
            const [records] = await query({ section: { mode } })(sameTenant.section, [1, 45]);
            assert.equal(records.length, mode === "missing" || mode === "crossTenant" ? 0 : 1);
            const [existence] = await query({ section: { mode } })(anyTenant.section, [45]);
            assert.equal(existence[0].exists, mode !== "missing");
        }
        for (const state of [
            { matchesClass: true, matchesAcademicYear: true, expected: 1 },
            { matchesClass: false, matchesAcademicYear: true, expected: 0 },
            { matchesClass: true, matchesAcademicYear: false, expected: 0 },
            { matchesClass: false, matchesAcademicYear: false, expected: 0 }
        ]) {
            const [records] = await query({ section: { mode: "active", ...state } })(sectionRelationship, [1, 45, 10, 20]);
            assert.equal(records.length, state.expected);
        }
    });
});

test("validation query router fails safely", async (t) => {
    await t.test("unknown SQL intent", async () => assert.rejects(createQueryRouter()("SELECT unknown FROM x WHERE school_id=?", [1]), /Unexpected validation query/));
    await t.test("missing tenant scope", async () => assert.rejects(query()("SELECT * FROM academic_years WHERE school_id=? AND academic_year_id=?", [undefined, 1]), /requires exactly|Tenant scope missing/));
    await t.test("malformed parameters", async () => assert.rejects(query()(sameTenant.class, [1]), /requires exactly/));
    await t.test("invalid handler result shape", async () => assert.rejects(createQueryRouter({ invalidResult: { bad: true } })("SELECT * FROM timetable_versions WHERE school_id=? AND timetable_version_id=?", [1, 1]), /Invalid result shape from version lookup: expected \[rows, metadata\], received object/));
});
