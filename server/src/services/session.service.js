const crypto = require("crypto");
const db = require("../config/database");
const { hashToken } = require("../middleware/auth.middleware");

const createSession = async (schoolId, userId) => {
    const token = crypto.randomBytes(48).toString("base64url");
    await db.promise().query(
        "INSERT INTO auth_sessions (school_id,user_id,token_hash,expires_at) VALUES (?,?,?,DATE_ADD(NOW(),INTERVAL 8 HOUR))",
        [schoolId, userId, hashToken(token)]
    );
    return token;
};
const revokeSession = (token) => db.promise().query("UPDATE auth_sessions SET revoked_at=NOW() WHERE token_hash=?", [hashToken(token)]);
module.exports = { createSession, revokeSession };
