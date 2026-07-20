
const db = require("../config/database");
const sendResponse = require("../utils/response");

const getBoards = (req, res) => {

    db.query(
    "SELECT * FROM boards ORDER BY board_name ASC",
        (err, results) => {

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

            sendResponse(
                res,
                200,
                true,
                "Boards fetched successfully",
                results
            );

        }
    );

};

const getGradesByBoard = (req, res) => {

    const boardId = req.params.boardId;

    const sql = `
        SELECT
            grade_id,
            grade_name,
            grade_order
        FROM grades
        WHERE board_id = ?
        AND is_active = TRUE
        ORDER BY grade_order ASC
    `;

    db.query(sql, [boardId], (err, results) => {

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

        sendResponse(
            res,
            200,
            true,
            "Grades fetched successfully",
            results
        );

    });

};

module.exports = {
    getBoards,
    getGradesByBoard
};  