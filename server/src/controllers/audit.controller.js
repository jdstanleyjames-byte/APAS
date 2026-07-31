const auditService = require("../services/audit.service");
const sendResponse = require("../utils/response");

const getAuditLogs = async (req, res) => {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const pageSize = Math.min(Math.max(Number(req.query.pageSize) || 25, 1), 100);
    try {
        const logs = await auditService.getAuditLogs(req.tenant.school_id, {
            entityType: req.query.entityType,
            action: req.query.action,
            page,
            pageSize,
        });
        return sendResponse(res, 200, true, "Audit logs fetched successfully", logs);
    } catch (error) {
        console.error("Get audit logs error:", error);
        return sendResponse(res, 500, false, "Unable to fetch audit logs", null);
    }
};

module.exports = { getAuditLogs };
