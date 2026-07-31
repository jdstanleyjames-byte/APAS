const schoolService = require("../services/school.service");
const auditService = require("../services/audit.service");
const sendResponse = require("../utils/response");

const getSchoolProfile = async (req, res) => {
    try {
        const school = await schoolService.getSchoolProfile(req.tenant.school_id);
        return sendResponse(res, 200, true, "School profile fetched successfully", school);
    } catch (error) {
        console.error("Get school profile error:", error);
        return sendResponse(res, 500, false, "Unable to fetch school profile", null);
    }
};

const updateSchoolProfile = async (req, res) => {
    const profile = req.body;
    if (!String(profile.school_name || "").trim() || !String(profile.timezone || "").trim()) {
        return sendResponse(res, 400, false, "School name and timezone are required", null);
    }

    try {
        const before = await schoolService.getSchoolProfile(req.tenant.school_id);
        const school = await schoolService.updateSchoolProfile(req.tenant.school_id, {
            ...profile,
            school_name: profile.school_name.trim(),
            timezone: profile.timezone.trim(),
        });
        await auditService.writeAuditLog({
            schoolId: req.tenant.school_id,
            action: "school.profile.updated",
            entityType: "school",
            entityId: String(req.tenant.school_id),
            beforeData: before,
            afterData: school,
            ipAddress: req.ip,
        });
        return sendResponse(res, 200, true, "School profile updated successfully", school);
    } catch (error) {
        console.error("Update school profile error:", error);
        return sendResponse(res, 500, false, "Unable to update school profile", null);
    }
};

module.exports = { getSchoolProfile, updateSchoolProfile };
