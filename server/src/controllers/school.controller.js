const schoolService = require("../services/school.service");
const auditService = require("../services/audit.service");
const sendResponse = require("../utils/response");
const { validateSchoolProfile } = require("../validations/schoolProfile.validation");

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
    const validation = validateSchoolProfile(req.body);
    if (!validation.valid) return sendResponse(res, 400, false, "Please correct the highlighted school profile fields", { errors: validation.errors });

    try {
        const before = await schoolService.getSchoolProfile(req.tenant.school_id);
        const school = await schoolService.updateSchoolProfile(req.tenant.school_id, validation.value);
        await auditService.writeAuditLog({
            schoolId: req.tenant.school_id,
            actorUserId: req.auth.user_id,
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
