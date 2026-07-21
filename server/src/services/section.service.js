const db = require("../config/database");

// ==========================================
// Get All Sections
// ==========================================

const getAllSections = () => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT

                s.section_id,
                s.grade_id,
                g.grade_name,

                s.section_name,
                s.is_active

            FROM sections s

            JOIN grades g
                ON s.grade_id = g.grade_id

            ORDER BY
                g.grade_id ASC,
                s.section_name ASC
        `;

        db.query(sql, (err, results) => {

            if (err) {
                return reject(err);
            }

            resolve(results);

        });

    });

};


// ==========================================
// Get Sections By Grade
// ==========================================

const getSectionsByGrade = (gradeId) => {

    return new Promise((resolve, reject) => {

const sql = `
    SELECT

        section_id,
        grade_id,
        section_name,
        is_active

    FROM sections

    WHERE grade_id = ?
    AND is_active = 1

    ORDER BY section_name ASC
`;

        db.query(
            sql,
            [gradeId],
            (err, results) => {

                if (err) {
                    return reject(err);
                }

                resolve(results);

            }
        );

    });

};


// ==========================================
// Check Duplicate Section
// ==========================================

const checkSectionExists = (
    gradeId,
    sectionName
) => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT section_id

            FROM sections

            WHERE grade_id = ?
            AND section_name = ?

            LIMIT 1
        `;

        db.query(
            sql,
            [
                gradeId,
                sectionName
            ],
            (err, results) => {

                if (err) {
                    return reject(err);
                }

                resolve(
                    results.length > 0
                );

            }
        );

    });

};


// ==========================================
// Create Section
// ==========================================

const createSection = (
    gradeId,
    sectionName
) => {

    return new Promise((resolve, reject) => {

        const sql = `
            INSERT INTO sections (

                grade_id,
                section_name,
                is_active

            )

            VALUES (?, ?, ?)
        `;

        db.query(
            sql,
            [
                gradeId,
                sectionName,
                1
            ],
            (err, result) => {

                if (err) {
                    return reject(err);
                }

                resolve({
                    section_id:
                        result.insertId,

                    grade_id:
                        gradeId,

                    section_name:
                        sectionName,

                    is_active: 1
                });

            }
        );

    });

};


// ==========================================
// Update Section Status
// ==========================================

const updateSectionStatus = (
    sectionId,
    isActive
) => {

    return new Promise((resolve, reject) => {

        const sql = `
            UPDATE sections

            SET is_active = ?

            WHERE section_id = ?
        `;

        db.query(
            sql,
            [
                isActive,
                sectionId
            ],
            (err, result) => {

                if (err) {
                    return reject(err);
                }

                resolve(
                    result.affectedRows > 0
                );

            }
        );

    });

};


// ==========================================
// Export
// ==========================================

module.exports = {

    getAllSections,

    getSectionsByGrade,

    checkSectionExists,

    createSection,

    updateSectionStatus

};