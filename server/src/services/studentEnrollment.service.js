const db = require("../config/database");
const identifiers = require("./identifierAge.service");

const studentSelect = `SELECT s.student_id,s.admission_number,s.admission_application_id,s.first_name,s.last_name,s.preferred_name,s.gender,s.date_of_birth,
 e.record_id AS enrollment_id,e.academic_year_id,e.class_id,e.class_section_id,e.roll_number,e.enrollment_date,e.enrollment_status,e.exit_date,
 y.academic_year,c.class_name,cs.section_name
 FROM students s JOIN student_enrollments e ON e.student_id=s.student_id
 JOIN academic_years y ON y.academic_year_id=e.academic_year_id
 JOIN school_classes c ON c.class_id=e.class_id
 JOIN class_sections cs ON cs.section_id=e.class_section_id`;

const safeId = (value) => { const id = Number(value); return Number.isInteger(id) && id > 0 ? id : null; };
const normalText = (value) => String(value || "").trim() || null;
const queryOne = async (connection, sql, params) => { const [rows] = await connection.query(sql, params); return rows[0] || null; };

const approvedAdmissions = async (schoolId, query = {}) => {
    const values = [schoolId]; const where = ["a.school_id=?", "a.status='APPROVED'", "NOT EXISTS(SELECT 1 FROM students s WHERE s.school_id=a.school_id AND s.admission_application_id=a.application_id)"];
    if (query.search) { where.push("(a.application_number LIKE ? OR a.first_name LIKE ? OR a.last_name LIKE ? OR a.parent_mobile LIKE ?)"); values.push(...Array(4).fill(`%${query.search}%`)); }
    if (query.academic_year_id) { where.push("a.academic_year_id=?"); values.push(query.academic_year_id); }
    const [rows] = await db.promise().query(`SELECT a.application_id,a.application_number,a.first_name,a.last_name,a.gender,a.date_of_birth,a.parent_mobile,a.academic_year_id,a.applying_class_id,a.preferred_section_id,y.academic_year,c.class_name,cs.section_name FROM admission_applications a JOIN academic_years y ON y.academic_year_id=a.academic_year_id JOIN school_classes c ON c.class_id=a.applying_class_id LEFT JOIN class_sections cs ON cs.section_id=a.preferred_section_id WHERE ${where.join(" AND ")} ORDER BY a.decided_at DESC`, values);
    return rows;
};

const preview = async (schoolId, applicationId) => queryOne(db.promise(), `SELECT a.*,y.academic_year,c.class_name,cs.section_name FROM admission_applications a JOIN academic_years y ON y.academic_year_id=a.academic_year_id JOIN school_classes c ON c.class_id=a.applying_class_id LEFT JOIN class_sections cs ON cs.section_id=a.preferred_section_id WHERE a.school_id=? AND a.application_id=? AND a.status='APPROVED'`, [schoolId, applicationId]);


const validateReferences = async (connection, schoolId, body) => {
    const academicYearId = safeId(body.academic_year_id); const classId = safeId(body.class_id); const sectionId = safeId(body.section_id);
    if (!academicYearId || !classId || !sectionId) throw new Error("Academic Year, Class, and Section are required.");
    const year = await queryOne(connection, "SELECT academic_year_id,academic_year FROM academic_years WHERE school_id=? AND academic_year_id=? AND status NOT IN ('ARCHIVED')", [schoolId, academicYearId]);
    if (!year) throw new Error("Academic Year is unavailable for this school.");
    const classRow = await queryOne(connection, "SELECT class_id FROM school_classes WHERE school_id=? AND class_id=? AND status='ACTIVE'", [schoolId, classId]);
    if (!classRow) throw new Error("Class is unavailable for this school.");
    const section = await queryOne(connection, "SELECT section_id FROM class_sections WHERE school_id=? AND section_id=? AND class_id=? AND academic_year_id=? AND status='ACTIVE'", [schoolId, sectionId, classId, academicYearId]);
    if (!section) throw new Error("Section must be active and belong to the selected Class and Academic Year.");
    return { academicYearId, classId, sectionId, year };
};

const getStudent = async (schoolId, studentId) => {
    const student = await queryOne(db.promise(), `${studentSelect} WHERE s.school_id=? AND s.student_id=? ORDER BY e.is_current DESC,e.enrollment_date DESC`, [schoolId, studentId]);
    if (!student) return null;
    const connection = db.promise(); const [guardians] = await connection.query("SELECT guardian_type,full_name,occupation,email,mobile,is_primary FROM student_guardians WHERE school_id=? AND student_id=? ORDER BY is_primary DESC,guardian_id", [schoolId, studentId]);
    const [history] = await connection.query("SELECT * FROM student_enrollment_history WHERE school_id=? AND student_id=? ORDER BY created_at DESC", [schoolId, studentId]);
    return { student, guardians, enrollment_history: history };
};

const listStudents = async (schoolId, query = {}) => {
    const where = ["s.school_id=?", "s.is_archived=FALSE"]; const values = [schoolId];
    for (const [key, column] of [["academic_year_id", "e.academic_year_id"], ["class_id", "e.class_id"], ["section_id", "e.class_section_id"], ["status", "e.enrollment_status"]]) if (query[key]) { where.push(`${column}=?`); values.push(query[key]); }
    if (query.search) { where.push("(s.admission_number LIKE ? OR s.first_name LIKE ? OR s.last_name LIKE ? OR s.preferred_name LIKE ? OR e.roll_number LIKE ?)"); values.push(...Array(5).fill(`%${query.search}%`)); }
    const pageSize = Math.min(Math.max(Number(query.page_size) || 25, 1), 100); const page = Math.max(Number(query.page) || 1, 1);
    const [rows] = await db.promise().query(`${studentSelect} WHERE ${where.join(" AND ")} ORDER BY s.created_at DESC LIMIT ? OFFSET ?`, [...values, pageSize, (page - 1) * pageSize]);
    const [[count]] = await db.promise().query(`SELECT COUNT(*) total FROM students s JOIN student_enrollments e ON e.student_id=s.student_id WHERE ${where.join(" AND ")}`, values);
    return { rows, total: count.total, page, pageSize };
};

const enrolled = async (schoolId, query = {}) => {
    const academicYearId = safeId(query.academic_year_id); const classId = safeId(query.class_id); const sectionId = safeId(query.section_id); if (!academicYearId || !classId || !sectionId) throw new Error("Academic Year, Class, and Section are required.");
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(query.date || "")) ? query.date : new Date().toISOString().slice(0, 10);
    const [rows] = await db.promise().query(`${studentSelect} WHERE s.school_id=? AND e.academic_year_id=? AND e.class_id=? AND e.class_section_id=? AND s.is_archived=FALSE AND e.enrollment_status='ACTIVE' AND e.enrollment_date<=? AND (e.exit_date IS NULL OR e.exit_date>=?) ORDER BY e.roll_number IS NULL,e.roll_number,s.first_name,s.last_name`, [schoolId, academicYearId, classId, sectionId, date, date]);
    return rows.map((row) => ({ student_id: row.student_id, admission_number: row.admission_number, roll_number: row.roll_number, full_name: `${row.first_name} ${row.last_name || ""}`.trim(), preferred_name: row.preferred_name, current_enrollment_status: row.enrollment_status }));
};

const enroll = async (schoolId, actorId, payload) => {
    const connection = db.promise();
    try {
        await connection.beginTransaction();
        const applicationId = safeId(payload.application_id); if (!applicationId) throw new Error("Approved Admission is required.");
        const application = await queryOne(connection, "SELECT * FROM admission_applications WHERE school_id=? AND application_id=? AND status='APPROVED' FOR UPDATE", [schoolId, applicationId]);
        if (!application) throw new Error("Only an Approved Admission from this school can be enrolled.");
        const duplicate = await queryOne(connection, "SELECT student_id FROM students WHERE school_id=? AND admission_application_id=?", [schoolId, applicationId]);
        if (duplicate) { const error = new Error("This Admission has already been enrolled."); error.code = "DUPLICATE_ENROLLMENT"; throw error; }
        const refs = await validateReferences(connection, schoolId, payload);
        const enrollmentDate = /^\d{4}-\d{2}-\d{2}$/.test(String(payload.enrollment_date || "")) ? payload.enrollment_date : new Date().toISOString().slice(0, 10);
        let eligibility = null;
        try { eligibility = await identifiers.evaluate(schoolId, { board_id: payload.board_id, academic_year_id: refs.academicYearId, class_id: refs.classId, date_of_birth: application.date_of_birth }); } catch (error) { throw new Error(error.message || "Unable to evaluate age eligibility."); }
        const overrideReason = normalText(payload.eligibility_override_reason);
        if (eligibility.result === "NOT_ELIGIBLE" && payload.enforce_eligibility && !overrideReason) throw new Error("Age eligibility override reason is required.");
        let rollNumber = normalText(payload.roll_number);
        if (!rollNumber) rollNumber = await identifiers.nextRoll(connection, schoolId, refs);
        if (rollNumber) { const occupied = await queryOne(connection, "SELECT record_id FROM student_enrollments WHERE school_id=? AND academic_year_id=? AND class_id=? AND class_section_id=? AND roll_number=?", [schoolId, refs.academicYearId, refs.classId, refs.sectionId, rollNumber]); if (occupied) { const error = new Error("Roll Number is already used in this Academic Year, Class, and Section."); error.code = "DUPLICATE_ROLL"; throw error; } }
        const admissionNumber = await identifiers.nextAdmission(connection, schoolId, refs.year.academic_year);
        const [studentResult] = await connection.query("INSERT INTO students(school_id,admission_application_id,admission_number,first_name,last_name,preferred_name,date_of_birth,gender,blood_group,father_name,mother_name,parent_phone,parent_email,address) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)", [schoolId, application.application_id, admissionNumber, application.first_name, application.last_name, normalText(payload.preferred_name), application.date_of_birth, application.gender, application.blood_group, application.father_name, application.mother_name, application.parent_mobile, application.parent_email, normalText(payload.address)]);
        const studentId = studentResult.insertId;
        const [enrollmentResult] = await connection.query("INSERT INTO student_enrollments(school_id,student_id,academic_year_id,class_id,class_section_id,roll_number,student_status,is_current,enrollment_date,enrollment_status,eligibility_evaluation,eligibility_override_reason,enrolled_by_user_id) VALUES(?,?,?,?,?,?, 'ACTIVE',TRUE,?,'ACTIVE',?,?,?)", [schoolId, studentId, refs.academicYearId, refs.classId, refs.sectionId, rollNumber, enrollmentDate, JSON.stringify(eligibility), overrideReason, actorId]);
        const guardians = [["FATHER", application.father_name, application.guardian_occupation, application.parent_email, application.parent_mobile], ["MOTHER", application.mother_name, null, application.parent_email, application.parent_mobile], ["GUARDIAN", application.guardian_name, application.guardian_occupation, application.parent_email, application.parent_mobile]].filter((item) => item[1]);
        for (const [type, name, occupation, email, mobile] of guardians) await connection.query("INSERT INTO student_guardians(school_id,student_id,guardian_type,full_name,occupation,email,mobile,is_primary) VALUES(?,?,?,?,?,?,?,?)", [schoolId, studentId, type, name, occupation, email, mobile, type === "FATHER"]);
        const afterData = { admission_number: admissionNumber, academic_year_id: refs.academicYearId, class_id: refs.classId, section_id: refs.sectionId, roll_number: rollNumber, enrollment_date: enrollmentDate, eligibility };
        await connection.query("INSERT INTO student_enrollment_history(school_id,student_id,enrollment_id,action,after_data,actor_user_id) VALUES(?,?,?,'ENROLLED',?,?)", [schoolId, studentId, enrollmentResult.insertId, JSON.stringify(afterData), actorId]);
        await connection.query("INSERT INTO audit_logs(school_id,actor_user_id,action,entity_type,entity_id,after_data) VALUES(?,?, 'student.enrolled','student',?,?)", [schoolId, actorId, String(studentId), JSON.stringify({ application_id: applicationId, ...afterData })]);
        await connection.commit(); return getStudent(schoolId, studentId);
    } catch (error) { await connection.rollback(); throw error; }
};

module.exports = { approvedAdmissions, preview, enroll, listStudents, getStudent, enrolled };
