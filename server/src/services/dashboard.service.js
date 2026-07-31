const db = require("../config/database");

// ==============================
// GET DASHBOARD SUMMARY
// ==============================

const getDashboardSummary = () => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT
                (SELECT academic_year FROM academic_years WHERE is_active = 1 LIMIT 1) AS activeAcademicYear,
                (SELECT COUNT(*)
                    FROM student_enrollments se
                    JOIN academic_years ay ON ay.academic_year_id = se.academic_year_id
                    JOIN students s ON s.student_id = se.student_id
                    WHERE ay.is_active = 1 AND se.is_current = 1 AND s.is_archived = 0) AS totalStudents,
                (SELECT COUNT(DISTINCT s.student_id)
                    FROM students s
                    JOIN student_enrollments se ON se.student_id = s.student_id
                    JOIN academic_years ay ON ay.academic_year_id = se.academic_year_id
                    WHERE ay.is_active = 1
                      AND DATE(s.created_at) BETWEEN ay.start_date AND ay.end_date) AS totalAdmissions,
                (SELECT COUNT(*) FROM grades) AS totalGrades,
                (SELECT COUNT(*) FROM sections) AS totalSections;
        `;

        db.query(sql, (err, results) => {

            if (err) {
                return reject(err);
            }

            resolve(results[0]);

        });

    });

};

module.exports = {
    getDashboardSummary
};
