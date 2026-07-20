const db = require("../config/database");

// ==============================
// GET DASHBOARD SUMMARY
// ==============================

const getDashboardSummary = () => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT
                (SELECT COUNT(*) FROM students) AS totalStudents,
                (SELECT COUNT(*) FROM student_enrollments) AS totalAdmissions,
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