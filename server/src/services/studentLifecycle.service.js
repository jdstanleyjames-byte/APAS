const db = require("../config/database");

const getEnrollmentHistory = async (studentId) => {
    const [rows] = await db.promise().query(
        `SELECT
            se.record_id, se.academic_year_id, ay.academic_year,
            b.board_name, g.grade_name, sec.section_name,
            se.roll_number, se.student_status, se.is_current,
            se.enrollment_date, se.exit_date, se.exit_reason, se.remarks
        FROM student_enrollments se
        JOIN academic_years ay ON ay.academic_year_id = se.academic_year_id
        JOIN boards b ON b.board_id = se.board_id
        JOIN grades g ON g.grade_id = se.grade_id
        JOIN sections sec ON sec.section_id = se.section_id
        WHERE se.student_id = ?
        ORDER BY ay.start_date DESC, se.record_id DESC`,
        [studentId]
    );

    return rows;
};

const assertStudent = async (connection, studentId) => {
    const [students] = await connection.query(
        "SELECT student_id, is_archived FROM students WHERE student_id = ? FOR UPDATE",
        [studentId]
    );

    if (!students.length) throw new Error("Student not found");
    return students[0];
};

const closeCurrentEnrollment = async (connection, studentId, status, effectiveDate, reason) => {
    const [current] = await connection.query(
        "SELECT record_id FROM student_enrollments WHERE student_id = ? AND is_current = 1 FOR UPDATE",
        [studentId]
    );

    if (!current.length) return null;

    await connection.query(
        `UPDATE student_enrollments
         SET is_current = 0, student_status = ?, exit_date = ?, exit_reason = ?
         WHERE record_id = ?`,
        [status, effectiveDate, reason || null, current[0].record_id]
    );

    return current[0].record_id;
};

const archiveStudent = async (studentId, effectiveDate, reason) => {
    const connection = db.promise();
    await connection.beginTransaction();

    try {
        await assertStudent(connection, studentId);
        const enrollmentId = await closeCurrentEnrollment(
            connection, studentId, "ARCHIVED", effectiveDate, reason
        );

        await connection.query(
            `UPDATE students
             SET is_archived = 1, archived_at = NOW(), archive_reason = ?
             WHERE student_id = ?`,
            [reason || null, studentId]
        );
        await connection.query(
            `INSERT INTO student_lifecycle_events
             (student_id, from_enrollment_id, event_type, effective_date, remarks)
             VALUES (?, ?, 'ARCHIVED', ?, ?)`,
            [studentId, enrollmentId, effectiveDate, reason || null]
        );
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    }
};

const withdrawOrTransferStudent = async (studentId, eventType, effectiveDate, reason) => {
    const status = eventType === "TRANSFERRED" ? "TRANSFERRED" : "WITHDRAWN";
    const connection = db.promise();
    await connection.beginTransaction();

    try {
        await assertStudent(connection, studentId);
        const enrollmentId = await closeCurrentEnrollment(
            connection, studentId, status, effectiveDate, reason
        );

        if (!enrollmentId) throw new Error("Student has no active enrollment");
        await connection.query(
            `INSERT INTO student_lifecycle_events
             (student_id, from_enrollment_id, event_type, effective_date, remarks)
             VALUES (?, ?, ?, ?, ?)`,
            [studentId, enrollmentId, eventType, effectiveDate, reason || null]
        );
        await connection.commit();
    } catch (error) {
        await connection.rollback();
        throw error;
    }
};

const promoteStudent = async (studentId, target, effectiveDate, remarks) => {
    const connection = db.promise();
    await connection.beginTransaction();

    try {
        const student = await assertStudent(connection, studentId);
        if (student.is_archived) throw new Error("Archived students must be re-admitted before promotion");

        const [currentRows] = await connection.query(
            `SELECT record_id, academic_year_id
             FROM student_enrollments
             WHERE student_id = ? AND is_current = 1 FOR UPDATE`,
            [studentId]
        );
        if (!currentRows.length) throw new Error("Student has no active enrollment");
        if (Number(currentRows[0].academic_year_id) === Number(target.academic_year_id)) {
            throw new Error("Promotion must use a new academic year");
        }

        const [existingTarget] = await connection.query(
            "SELECT record_id FROM student_enrollments WHERE student_id = ? AND academic_year_id = ? FOR UPDATE",
            [studentId, target.academic_year_id]
        );
        if (existingTarget.length) throw new Error("Student already has an enrollment for the target academic year");

        await connection.query(
            `UPDATE student_enrollments
             SET is_current = 0, student_status = 'PROMOTED', exit_date = ?, exit_reason = ?
             WHERE record_id = ?`,
            [effectiveDate, remarks || "Promoted", currentRows[0].record_id]
        );
        const [result] = await connection.query(
            `INSERT INTO student_enrollments
             (student_id, academic_year_id, board_id, grade_id, section_id, roll_number,
              student_status, is_current, enrollment_date, remarks)
             VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE', 1, ?, ?)`,
            [studentId, target.academic_year_id, target.board_id, target.grade_id,
                target.section_id, target.roll_number || null, effectiveDate, remarks || null]
        );
        await connection.query(
            `INSERT INTO student_lifecycle_events
             (student_id, from_enrollment_id, to_enrollment_id, event_type, effective_date, remarks)
             VALUES (?, ?, ?, 'PROMOTED', ?, ?)`,
            [studentId, currentRows[0].record_id, result.insertId, effectiveDate, remarks || null]
        );
        await connection.commit();
        return { record_id: result.insertId };
    } catch (error) {
        await connection.rollback();
        throw error;
    }
};

module.exports = {
    getEnrollmentHistory,
    archiveStudent,
    withdrawOrTransferStudent,
    promoteStudent,
};
