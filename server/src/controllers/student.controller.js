const studentService = require("../services/student.service");
const sendResponse = require("../utils/response");
const { validateStudent } =
require("../validations/student.validation");
const {
    calculateAge
} = require("../utils/ageCalculator");

const {
    getRecommendedClass
} = require("../utils/cbseEligibility");
const auditService = require("../services/audit.service");

// ==============================
// Get All Students
// ==============================

const getStudents = async (req, res) => {

    try {

        const students = await studentService.getStudents();

        sendResponse(
            res,
            200,
            true,
            "Students fetched successfully",
            students
        );

    } catch (err) {

        console.log(err);

        sendResponse(
            res,
            500,
            false,
            "Database error",
            null
        );

    }

};

// ==============================
// Get Student By ID
// ==============================

const getStudentById = async (req, res) => {

    try {

        const studentId = req.params.id;

        const results = await studentService.getStudentById(studentId);

        if (results.length === 0) {

            return sendResponse(
                res,
                404,
                false,
                "Student not found",
                null
            );

        }

        sendResponse(
            res,
            200,
            true,
            "Student fetched successfully",
            results[0]
        );

    } catch (err) {

        console.log(err);

        sendResponse(
            res,
            500,
            false,
            "Database error",
            null
        );

    }

};

// ==============================
// Get Next Admission Number
// ==============================

const getNextAdmissionNumber = async (req, res) => {

    try {

        const admissionNumber =
            await studentService.getNextAdmissionNumber();

        return sendResponse(
            res,
            200,
            true,
            "Next admission number generated",
            {
                admission_number: admissionNumber
            }
        );

    } catch (err) {

        console.log(err);

        return sendResponse(
            res,
            500,
            false,
            "Database error",
            null
        );

    }

};

// ==============================
// Search Students
// ==============================

const searchStudents = async (req, res) => {

    try {

        const keyword = req.query.q;

        if (!keyword) {

            return sendResponse(
                res,
                400,
                false,
                "Search keyword is required",
                null
            );

        }

        const students =
            await studentService.searchStudents(keyword);

        return sendResponse(
            res,
            200,
            true,
            `${students.length} student(s) found`,
            students
);

    } catch (err) {

        console.log(err);

        return sendResponse(
            res,
            500,
            false,
            "Database error",
            null
        );

    }

};

// ==============================
// Create Student
// ==============================


const createStudent = async (req, res) => {

    try {

        req.body.school_id = req.tenant.school_id;

        const errors = validateStudent(req.body);

        if (errors.length > 0) {

            return sendResponse(
                res,
                400,
                false,
                "Validation Failed",
                errors
            );

        }

        const admissionExists =
            await studentService.checkAdmissionNumberExists(
                req.body.admission_number
            );

        if (admissionExists) {

            return sendResponse(
                res,
                409,
                false,
                "Admission Number already exists.",
                null
            );

        }

        const student =
            await studentService.createStudent(req.body);

        await auditService.writeAuditLog({
            schoolId: req.tenant.school_id,
            action: "student.admitted",
            entityType: "student",
            entityId: String(student.student_id),
            afterData: {
                admission_number: student.admission_number,
                academic_year_id: req.body.academic_year_id,
                grade_id: req.body.grade_id,
                section_id: req.body.section_id
            },
            ipAddress: req.ip
        });

        return sendResponse(
            res,
            201,
            true,
            "Student admitted successfully",
            student
        );

    } catch (err) {

        console.error(err);

        return sendResponse(
            res,
            500,
            false,
            "Database error",
            null
        );

    }

};

// ==============================
// Check CBSE Eligibility
// ==============================

const checkEligibility = (req, res) => {

    const { dob } = req.query;

    if (!dob) {

        return sendResponse(
            res,
            400,
            false,
            "Date of Birth is required",
            null
        );

    }

    const age = calculateAge(dob);

    const recommendedClass =
        getRecommendedClass(age.years);

    return sendResponse(
        res,
        200,
        true,
        "Eligibility calculated",
        {
            date_of_birth: dob,
            age,
            recommended_class: recommendedClass
        }
    );

};

// ==============================
// Update Student
// ==============================

const updateStudent = async (req, res) => {

    try {

        const studentId =
            req.params.id;


        // ==========================================
        // CHECK STUDENT EXISTS
        // ==========================================

        const existingStudent =
            await studentService.getStudentById(
                studentId
            );


        if (
            existingStudent.length === 0
        ) {

            return sendResponse(
                res,
                404,
                false,
                "Student not found",
                null
            );

        }


        // ==========================================
        // UPDATE STUDENT
        // ==========================================

        const updatedStudent =
            await studentService.updateStudent(
                studentId,
                req.body
            );


        return sendResponse(
            res,
            200,
            true,
            "Student updated successfully",
            updatedStudent
        );


    } catch (err) {

        console.error(
            "Update Student Error:",
            err
        );


        return sendResponse(
            res,
            500,
            false,
            "Database error",
            null
        );

    }

};

module.exports = {

    getStudents,

    getStudentById,

    searchStudents,

    checkEligibility,

    getNextAdmissionNumber,

    createStudent,

    updateStudent

};
