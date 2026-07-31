const crypto = require("crypto");
const db = require("../config/database");

const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");

const requireAuth = async (req, res, next) => {
    const header = req.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return res.status(401).json({ success: false, message: "Authentication is required", data: null });
    try {
        const [rows] = await db.promise().query(
            `SELECT u.user_id, u.full_name, u.email, s.session_id
             FROM auth_sessions s JOIN users u ON u.user_id=s.user_id
             WHERE s.token_hash=? AND s.school_id=? AND s.revoked_at IS NULL
               AND s.expires_at > NOW() AND u.is_active=1 LIMIT 1`,
            [hashToken(token), req.tenant.school_id]
        );
        if (!rows.length) return res.status(401).json({ success: false, message: "Session is invalid or expired", data: null });
        req.auth = rows[0];
        await db.promise().query("UPDATE auth_sessions SET last_seen_at=NOW() WHERE session_id=?", [req.auth.session_id]);
        return next();
    } catch (error) { return next(error); }
};

const requirePermission = (permissionKey) => async (req, res, next) => {
    try {
        const [rows] = await db.promise().query(
            `SELECT 1 FROM user_roles ur JOIN role_permissions rp ON rp.role_id=ur.role_id
             JOIN permissions p ON p.permission_id=rp.permission_id
             WHERE ur.user_id=? AND p.permission_key=? LIMIT 1`,
            [req.auth.user_id, permissionKey]
        );
        if (!rows.length) return res.status(403).json({ success:false, message:"You do not have permission for this action", data:null });
        return next();
    } catch (error) { return next(error); }
};

module.exports = { requireAuth, requirePermission, hashToken };
