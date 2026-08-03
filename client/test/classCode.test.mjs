import test from "node:test";
import assert from "node:assert/strict";
import { suggestClassCode } from "../src/components/settings/classCode.js";

test("suggestClassCode normalizes common APAS class names", () => {
    const cases = [["Kindergarten","KG"],["Kinder Garten","KG"],["Lower Kindergarten","LKG"],["Upper-Kindergarten","UKG"],["pre kindergarten","PRE-KG"],["Nursery","NUR"],["Grade 1","G1"],["Class 10","C10"]];
    for (const [name, code] of cases) assert.equal(suggestClassCode(name), code);
});
