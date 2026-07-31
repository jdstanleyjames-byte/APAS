const db = require("../config/database");

// A browser-controlled header is never used to pick a tenant. Development uses
// a server-side default; production derives it from an approved tenant domain.
const resolveTenant = async (req, res, next) => {
    const hostname = String(req.hostname || "").toLowerCase();
    const tenantDomain = String(process.env.APAS_TENANT_DOMAIN || "").toLowerCase();
    let schoolCode = process.env.APAS_DEFAULT_SCHOOL_CODE;

    if (process.env.NODE_ENV === "production") {
        if (!tenantDomain || !hostname.endsWith(`.${tenantDomain}`)) {
            return res.status(400).json({ success: false, message: "A valid APAS school domain is required", data: null });
        }
        schoolCode = hostname.slice(0, -(tenantDomain.length + 1)).toUpperCase();
    }
    if (!schoolCode) return res.status(500).json({ success: false, message: "School tenant is not configured", data: null });

    try {
        const [schools] = await db.promise().query(
            `SELECT school_id, school_code, school_name, timezone
             FROM schools WHERE school_code = ? AND is_active = 1 LIMIT 1`,
            [schoolCode]
        );

        if (!schools.length) {
            return res.status(404).json({ success: false, message: "School tenant was not found", data: null });
        }

        req.tenant = schools[0];
        return next();
    } catch (error) {
        console.error("Tenant resolution error:", error);
        return res.status(500).json({ success: false, message: "Unable to resolve school tenant", data: null });
    }
};

module.exports = resolveTenant;
