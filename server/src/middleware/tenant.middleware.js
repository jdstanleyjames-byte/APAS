const db = require("../config/database");

// The header is mandatory in production. The fallback preserves the existing
// single-school development installation until tenant selection is introduced.
const resolveTenant = async (req, res, next) => {
    const schoolCode = req.get("x-school-code") || process.env.APAS_DEFAULT_SCHOOL_CODE || "SJPS-OMALUR";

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
