const db = require("../config/database");
const sendResponse = require("../utils/response");


const getAllGrades = (req, res) => {

    const sql = `
        SELECT
            grades.grade_id,
            grades.grade_name,
            sections.section_id,
            sections.section_name
        FROM grades
        LEFT JOIN sections
        ON grades.grade_id = sections.grade_id
        ORDER BY grades.grade_id
    `;


    db.query(sql, (err, results) => {

        if (err) {
            console.log(err);

            return sendResponse(
                res,
                500,
                false,
                "Database error",
                null
            );
        }


        const grades = {};

        results.forEach(row => {

            if (!grades[row.grade_id]) {

                grades[row.grade_id] = {
                    grade_id: row.grade_id,
                    grade_name: row.grade_name,
                    sections: []
                };

            }


            if (row.section_id) {

                grades[row.grade_id].sections.push({
                    section_id: row.section_id,
                    section_name: row.section_name
                });

            }

        });


        sendResponse(
            res,
            200,
            true,
            "Grades fetched successfully",
            Object.values(grades)
        );

    });

};

const getGradeById = (req, res) => {

    const gradeId = req.params.id;

    const sql = `
        SELECT
            grades.grade_id,
            grades.grade_name,
            sections.section_id,
            sections.section_name
        FROM grades
        LEFT JOIN sections
        ON grades.grade_id = sections.grade_id
        WHERE grades.grade_id = ?
    `;

    db.query(sql, [gradeId], (err, results) => {

        if (err) {
            console.log(err);

            return sendResponse(
                res,
                500,
                false,
                "Database error",
                null
            );
        }

        if (results.length === 0) {
    return sendResponse(
        res,
        404,
        false,
        "Grade not found",
        null
    );
}

const grade = {
    grade_id: results[0].grade_id,
    grade_name: results[0].grade_name,
    sections: results
        .filter(row => row.section_id)
        .map(row => ({
            section_id: row.section_id,
            section_name: row.section_name
        }))
};


sendResponse(
    res,
    200,
    true,
    "Grade fetched successfully",
    grade
);

    });

};



module.exports = {
    getAllGrades,
    getGradeById
};