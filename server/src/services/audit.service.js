const db = require("../config/database");

const writeAuditLog = async ({ schoolId, actorUserId = null, action, entityType, entityId = null, beforeData = null, afterData = null, ipAddress = null }) => {
    await db.promise().query(
        `INSERT INTO audit_logs
         (school_id, actor_user_id, action, entity_type, entity_id, before_data, after_data, ip_address)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [schoolId, actorUserId, action, entityType, entityId,
            beforeData ? JSON.stringify(beforeData) : null,
            afterData ? JSON.stringify(afterData) : null,
            ipAddress]
    );
};

const getAuditLogs = async (schoolId, { entityType, action, page = 1, pageSize = 25 }) => {
    const offset = (page - 1) * pageSize;
    const filters = ["school_id = ?"];
    const values = [schoolId];

    if (entityType) { filters.push("entity_type = ?"); values.push(entityType); }
    if (action) { filters.push("action = ?"); values.push(action); }

    const where = filters.join(" AND ");
    const [rows] = await db.promise().query(
        `SELECT audit_log_id, action, entity_type, entity_id, ip_address, created_at
         FROM audit_logs WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
        [...values, pageSize, offset]
    );
    const [[count]] = await db.promise().query(
        `SELECT COUNT(*) AS total FROM audit_logs WHERE ${where}`,
        values
    );
    return { rows, total: count.total, page, pageSize };
};

module.exports = { writeAuditLog, getAuditLogs };
