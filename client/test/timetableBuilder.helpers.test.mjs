import test from "node:test";
import assert from "node:assert/strict";
import { blockingCount, canUsePermission, entryKey, filterSections, filterVersions, isDraft, isReadOnly, mapEntries, workingDayNames } from "../src/pages/Academics/timetableBuilder.helpers.js";

test("timetable route permissions and lifecycle action visibility", () => {
    assert.equal(canUsePermission({ permissions: ["timetable.read"] }, "timetable.read"), true);
    assert.equal(canUsePermission({ permissions: ["timetable.read"] }, "timetable.manage"), false);
    assert.equal(canUsePermission({ roles: ["School Administrator"] }, "timetable.publish"), true);
    assert.equal(isDraft({ status: "DRAFT" }), true); assert.equal(isReadOnly({ status: "PUBLISHED" }), true); assert.equal(isReadOnly({ status: "ARCHIVED" }), true);
});
test("dependent selectors retain only matching sections and versions", () => {
    const sections = [{ section_id: 1, class_id: 2, academic_year_id: 3 }, { section_id: 2, class_id: 2, academic_year_id: 4 }];
    assert.deepEqual(filterSections(sections, 2, 3).map((item) => item.section_id), [1]);
    const versions = [{ timetable_version_id: 1, academic_year_id: 3, class_id: 2, section_id: 1 }, { timetable_version_id: 2, academic_year_id: 3, class_id: 4, section_id: 1 }];
    assert.deepEqual(filterVersions(versions, { academic_year_id: 3, class_id: 2, section_id: 1 }).map((item) => item.timetable_version_id), [1]);
});
test("cell mapping and structured backend conflicts are display-ready", () => {
    const entries = mapEntries([{ day_of_week: "MONDAY", period_id: 9, subject_id: 1 }]);
    assert.equal(entries.get(entryKey("MONDAY", 9)).subject_id, 1);
    assert.equal(blockingCount([{ blocking: true }, { blocking: false }, { blocking: true }]), 2);
});

test("working-day API objects become enabled weekday names for grid headers and cells", () => {
    const days = workingDayNames([
        { day_of_week: "MONDAY", is_enabled: 1 },
        { day_of_week: "TUESDAY", is_enabled: true },
        { day_of_week: "WEDNESDAY", is_enabled: 0 }
    ]);
    assert.deepEqual(days, ["MONDAY", "TUESDAY"]);
    assert.equal(days.includes("MONDAY"), true);
});
