const test = require("node:test");
const assert = require("node:assert/strict");
const { hashPassword, verifyPassword } = require("../src/utils/password");

test("password hashes verify only the original password", () => {
    const hash = hashPassword("a-secure-password");
    assert.notEqual(hash, "a-secure-password");
    assert.equal(verifyPassword("a-secure-password", hash), true);
    assert.equal(verifyPassword("wrong-password", hash), false);
});
