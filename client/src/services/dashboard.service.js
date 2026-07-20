const db = require("../config/db");

const getDashboardSummary = () => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT

                (SELECT COUNT(*) FROM students) AS total_students,

                (SELECT COUNT(*) FROM student_enrollments
                 WHERE student_status='ACTIVE') AS active_students,

                (SELECT COUNT(*) FROM grades) AS total_classes;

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