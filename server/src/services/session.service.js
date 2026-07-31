const crypto = require("crypto");
const db = require("../config/database");
const { hashValue } = require("../utils/security");

const createSession = async (schoolId, userId) => {
    const token = crypto.randomBytes(48).toString("base64url");
    const maxHours = Number(process.env.APAS_SESSION_MAX_HOURS || 8);
    const idleMinutes = Number(process.env.APAS_SESSION_IDLE_MINUTES || 30);
    await db.promise().query(
        "INSERT INTO auth_sessions (school_id,user_id,token_hash,expires_at,idle_expires_at,last_seen_at) VALUES (?,?,?,DATE_ADD(NOW(),INTERVAL ? HOUR),DATE_ADD(NOW(),INTERVAL ? MINUTE),NOW())",
        [schoolId, userId, hashValue(token), maxHours, idleMinutes]
    );
    return token;
};
const revokeSession = (token, reason = "logout") => db.promise().query("UPDATE auth_sessions SET revoked_at=NOW(), revoked_reason=? WHERE token_hash=? AND revoked_at IS NULL", [reason, hashValue(token)]);
module.exports = { createSession, revokeSession };
