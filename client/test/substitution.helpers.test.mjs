import test from "node:test";
import assert from "node:assert/strict";
import { availableSubstitutes, substitutionReasonLabel } from "../src/pages/Academics/substitution.helpers.js";

test("substitution helper labels reasons and keeps only available teachers", () => {
    assert.equal(substitutionReasonLabel("MEDICAL_LEAVE"), "Medical Leave");
    assert.deepEqual(availableSubstitutes([{ staff_id: 1, available: true }, { staff_id: 2, available: false }]).map((item) => item.staff_id), [1]);
});
