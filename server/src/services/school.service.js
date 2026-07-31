const db = require("../config/database");

const getSchoolProfile = async (schoolId) => {
    const [rows] = await db.promise().query(
        `SELECT school_id, school_code, school_name, legal_name, email, phone,
                address, logo_url, timezone, is_active, created_at, updated_at
         FROM schools WHERE school_id = ?`,
        [schoolId]
    );
    return rows[0] || null;
};

const updateSchoolProfile = async (schoolId, profile) => {
    await db.promise().query(
        `UPDATE schools SET school_name = ?, legal_name = ?, email = ?, phone = ?,
         address = ?, logo_url = ?, timezone = ? WHERE school_id = ?`,
        [profile.school_name, profile.legal_name || null, profile.email || null,
            profile.phone || null, profile.address || null, profile.logo_url || null,
            profile.timezone, schoolId]
    );
    return getSchoolProfile(schoolId);
};

module.exports = { getSchoolProfile, updateSchoolProfile };
