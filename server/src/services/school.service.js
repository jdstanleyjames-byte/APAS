const db = require("../config/database");

const getSchoolProfile = async (schoolId) => {
    const [rows] = await db.promise().query(
        `SELECT s.school_id, s.school_code, s.school_name, s.legal_name, s.education_board,
                s.email, s.website, s.phone, s.registration_number, s.address, s.motto,
                s.logo_url, s.brand_primary_color, s.brand_secondary_color, s.timezone,
                s.is_active, s.created_at, s.updated_at, ay.academic_year AS active_academic_year
         FROM schools s
         LEFT JOIN academic_years ay ON ay.school_id = s.school_id AND ay.is_active = TRUE
         WHERE s.school_id = ?`,
        [schoolId]
    );
    return rows[0] || null;
};

const updateSchoolProfile = async (schoolId, profile) => {
    await db.promise().query(
        `UPDATE schools SET school_name=?, legal_name=?, education_board=?, email=?, website=?,
         phone=?, registration_number=?, address=?, motto=?, logo_url=?, brand_primary_color=?,
         brand_secondary_color=?, timezone=? WHERE school_id=?`,
        [profile.school_name, profile.legal_name, profile.education_board, profile.email,
            profile.website, profile.phone, profile.registration_number, profile.address,
            profile.motto, profile.logo_url, profile.brand_primary_color,
            profile.brand_secondary_color, profile.timezone, schoolId]
    );
    return getSchoolProfile(schoolId);
};

module.exports = { getSchoolProfile, updateSchoolProfile };
