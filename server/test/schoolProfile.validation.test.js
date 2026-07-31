const test = require("node:test");
const assert = require("node:assert/strict");
const { validateSchoolProfile } = require("../src/validations/schoolProfile.validation");

test("school profile validation accepts a complete normalized profile", () => {
    const result = validateSchoolProfile({
        school_name: "  APAS Academy  ", timezone: "Asia/Kolkata", email: "office@example.edu",
        website: "https://example.edu", logo_url: "https://example.edu/logo.png",
        brand_primary_color: "#123ABC", brand_secondary_color: "#f0a200"
    });
    assert.equal(result.valid, true);
    assert.equal(result.value.school_name, "APAS Academy");
});

test("school profile validation rejects missing and unsafe fields", () => {
    const result = validateSchoolProfile({ school_name: "", timezone: "", email: "not-an-email", website: "ftp://example.edu", brand_primary_color: "blue" });
    assert.equal(result.valid, false);
    assert.ok(result.errors.school_name);
    assert.ok(result.errors.timezone);
    assert.ok(result.errors.email);
    assert.ok(result.errors.website);
    assert.ok(result.errors.brand_primary_color);
});
