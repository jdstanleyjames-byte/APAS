const db = require("../config/database");
const { hashValue, getNetworkIdentifier } = require("../utils/security");

const WINDOW_MINUTES = Number(process.env.APAS_LOGIN_WINDOW_MINUTES || 15);
const MAX_FAILURES = Number(process.env.APAS_LOGIN_MAX_FAILURES || 5);
const COOLDOWN_MINUTES = Number(process.env.APAS_LOGIN_COOLDOWN_MINUTES || 15);
const NETWORK_WINDOW_MINUTES = Number(process.env.APAS_NETWORK_RATE_WINDOW_MINUTES || 1);
const NETWORK_MAX_REQUESTS = Number(process.env.APAS_NETWORK_RATE_MAX_REQUESTS || 30);

const identifiers = (schoolId, email, req) => ({ schoolId, emailHash: hashValue(String(email).toLowerCase()), networkHash: hashValue(getNetworkIdentifier(req)) });

const checkLoginAllowed = async (schoolId, email, req) => {
    const ids = identifiers(schoolId, email, req);
    const connection = db.promise();
    const [[network]] = await connection.query("SELECT * FROM auth_network_rate_limits WHERE school_id=? AND network_hash=?", [ids.schoolId, ids.networkHash]);
    if (network?.blocked_until && new Date(network.blocked_until) > new Date()) return { allowed: false, status: 429, message: "Too many sign-in attempts from this network. Please try again later." };
    if (network && new Date(network.window_started_at) > new Date(Date.now() - NETWORK_WINDOW_MINUTES * 60000) && network.request_count >= NETWORK_MAX_REQUESTS) {
        await connection.query("UPDATE auth_network_rate_limits SET blocked_until=DATE_ADD(NOW(), INTERVAL ? MINUTE) WHERE school_id=? AND network_hash=?", [NETWORK_WINDOW_MINUTES, ids.schoolId, ids.networkHash]);
        return { allowed: false, status: 429, message: "Too many sign-in attempts from this network. Please try again later." };
    }
    const [[attempt]] = await connection.query("SELECT * FROM auth_login_attempts WHERE school_id=? AND email_hash=? AND network_hash=?", [ids.schoolId, ids.emailHash, ids.networkHash]);
    if (attempt?.cooldown_until && new Date(attempt.cooldown_until) > new Date()) return { allowed: false, status: 429, message: "Too many failed attempts. Please try again later." };
    return { allowed: true, ids };
};

const recordNetworkAttempt = async (ids) => db.promise().query(
    `INSERT INTO auth_network_rate_limits (school_id,network_hash,window_started_at,request_count)
     VALUES (?,?,NOW(),1) ON DUPLICATE KEY UPDATE request_count=IF(window_started_at < DATE_SUB(NOW(),INTERVAL ? MINUTE),1,request_count+1), window_started_at=IF(window_started_at < DATE_SUB(NOW(),INTERVAL ? MINUTE),NOW(),window_started_at)`,
    [ids.schoolId, ids.networkHash, NETWORK_WINDOW_MINUTES, NETWORK_WINDOW_MINUTES]
);

const recordFailure = async (ids) => {
    await recordNetworkAttempt(ids);
    const connection = db.promise();
    const [[attempt]] = await connection.query(
        "SELECT failure_count, window_started_at FROM auth_login_attempts WHERE school_id=? AND email_hash=? AND network_hash=?",
        [ids.schoolId, ids.emailHash, ids.networkHash]
    );
    const isCurrentWindow = attempt && new Date(attempt.window_started_at) > new Date(Date.now() - WINDOW_MINUTES * 60000);
    const failureCount = isCurrentWindow ? Number(attempt.failure_count) + 1 : 1;
    const cooldownUntil = failureCount >= MAX_FAILURES ? new Date(Date.now() + COOLDOWN_MINUTES * 60000) : null;

    await connection.query(
        `INSERT INTO auth_login_attempts (school_id,email_hash,network_hash,failure_count,window_started_at,cooldown_until,last_attempt_at)
         VALUES (?,?,?,?,NOW(),?,NOW()) ON DUPLICATE KEY UPDATE
         failure_count=VALUES(failure_count), window_started_at=IF(?,window_started_at,NOW()),
         cooldown_until=VALUES(cooldown_until), last_attempt_at=NOW()`,
        [ids.schoolId, ids.emailHash, ids.networkHash, failureCount, cooldownUntil, Boolean(isCurrentWindow)]
    );
};

const recordSuccess = async (ids) => {
    await recordNetworkAttempt(ids);
    await db.promise().query("DELETE FROM auth_login_attempts WHERE school_id=? AND email_hash=? AND network_hash=?", [ids.schoolId, ids.emailHash, ids.networkHash]);
};

module.exports = { checkLoginAllowed, recordFailure, recordSuccess };
