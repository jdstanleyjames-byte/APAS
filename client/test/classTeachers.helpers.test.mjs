import test from "node:test";
import assert from "node:assert/strict";
import { assignmentIsReadOnly, availableSections } from "../src/pages/Academics/classTeacher.helpers.js";

test("Class Teacher form offers only active Sections for its selected Class and Academic Year", () => {
    const sections = [
        { section_id: 1, class_id: 2, academic_year_id: 3, status: "ACTIVE" },
        { section_id: 2, class_id: 2, academic_year_id: 4, status: "ACTIVE" },
        { section_id: 3, class_id: 2, academic_year_id: 3, status: "ARCHIVED" }
    ];
    assert.deepEqual(availableSections(sections, 2, 3).map((item) => item.section_id), [1]);
    assert.equal(assignmentIsReadOnly({ status: "ARCHIVED" }), true);
    assert.equal(assignmentIsReadOnly({ status: "ACTIVE" }), false);
});
