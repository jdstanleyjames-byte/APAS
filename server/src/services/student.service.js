const db = require("../config/database");


// ==========================================
// Get All Students
// ==========================================

const getStudents = () => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT

                s.student_id,
                s.admission_number,

                TRIM(
                    CONCAT(
                        s.first_name,
                        ' ',
                        IFNULL(s.last_name, '')
                    )
                ) AS student_name,

                s.gender,

                ay.academic_year,
                b.board_name,
                g.grade_name,
                sec.section_name,

                se.roll_number,
                se.student_status

            FROM students s

            JOIN student_enrollments se
                ON s.student_id = se.student_id

            JOIN academic_years ay
                ON se.academic_year_id = ay.academic_year_id

            JOIN boards b
                ON se.board_id = b.board_id

            JOIN grades g
                ON se.grade_id = g.grade_id

            JOIN sections sec
                ON se.section_id = sec.section_id

            WHERE
                se.is_current = 1
                AND s.is_archived = 0

            ORDER BY s.student_id DESC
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
// Get Student By ID - Complete Details
// ==========================================

const getStudentById = (studentId) => {

    return new Promise((resolve, reject) => {

        const sql = `

            SELECT

                -- ==========================================
                -- STUDENT BASIC DETAILS
                -- ==========================================

                s.student_id,
                s.admission_number,

                s.first_name,
                s.middle_name,
                s.last_name,

                s.date_of_birth,
                s.gender,

                s.udise_number,
                s.emis_number,

                s.photo_url,

                s.blood_group,


                -- ==========================================
                -- BASIC PARENT DETAILS FROM STUDENTS
                -- ==========================================

                s.father_name AS student_father_name,
                s.mother_name AS student_mother_name,

                s.parent_phone,
                s.parent_email,

                s.address,


                -- ==========================================
                -- PARENT DETAILS
                -- ==========================================

                sp.father_name,
                sp.father_qualification,
                sp.father_occupation,
                sp.father_designation,
                sp.father_company,
                sp.father_mobile,
                sp.father_email,

                sp.mother_name,
                sp.mother_qualification,
                sp.mother_occupation,
                sp.mother_designation,
                sp.mother_company,
                sp.mother_mobile,
                sp.mother_email,

                sp.residential_address,


                -- ==========================================
                -- ACADEMIC DETAILS
                -- ==========================================

                ay.academic_year,

                b.board_name,

                g.grade_name,

                sec.section_name,

                se.academic_year_id,
                se.board_id,
                se.grade_id,
                se.section_id,

                se.roll_number,

                se.student_status


            FROM students s


            -- ==========================================
            -- PARENT TABLE
            -- ==========================================

            LEFT JOIN student_parents sp

                ON s.student_id =
                   sp.student_id


            -- ==========================================
            -- ENROLLMENT TABLE
            -- ==========================================

            LEFT JOIN student_enrollments se

                ON s.student_id =
                   se.student_id
                AND se.is_current = 1


            -- ==========================================
            -- ACADEMIC YEAR
            -- ==========================================

            LEFT JOIN academic_years ay

                ON se.academic_year_id =
                   ay.academic_year_id


            -- ==========================================
            -- BOARD
            -- ==========================================

            LEFT JOIN boards b

                ON se.board_id =
                   b.board_id


            -- ==========================================
            -- GRADE
            -- ==========================================

            LEFT JOIN grades g

                ON se.grade_id =
                   g.grade_id


            -- ==========================================
            -- SECTION
            -- ==========================================

            LEFT JOIN sections sec

                ON se.section_id =
                   sec.section_id


            -- ==========================================
            -- FIND STUDENT
            -- ==========================================

            WHERE s.student_id = ?

        `;


        db.query(

            sql,

            [studentId],

            (err, results) => {

                if (err) {

                    return reject(err);

                }


                resolve(
                    results
                );

            }

        );

    });

};


// ==========================================
// Search Students
// ==========================================

const searchStudents = (keyword) => {

    return new Promise((resolve, reject) => {

        const sql = `

            SELECT

                s.student_id,
                s.admission_number,

                TRIM(
                    CONCAT(
                        s.first_name,
                        ' ',
                        IFNULL(s.last_name, '')
                    )
                ) AS student_name,

                s.father_name,

                s.parent_phone,

                g.grade_name,

                sec.section_name

            FROM students s

            JOIN student_enrollments se
                ON s.student_id = se.student_id

            JOIN grades g
                ON se.grade_id = g.grade_id

            JOIN sections sec
                ON se.section_id = sec.section_id

            WHERE

                se.is_current = 1
                AND s.is_archived = 0
                AND (
                s.admission_number LIKE ?

                OR s.first_name LIKE ?

                OR s.last_name LIKE ?

                OR s.father_name LIKE ?

                OR s.parent_phone LIKE ?
                )

            ORDER BY s.first_name

        `;


        const search =
            `%${keyword}%`;


        db.query(

            sql,

            [

                search,
                search,
                search,
                search,
                search

            ],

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
// Check Duplicate Admission Number
// ==========================================

const checkAdmissionNumberExists = (
    admissionNumber
) => {

    return new Promise((resolve, reject) => {

        const sql = `

            SELECT student_id

            FROM students

            WHERE admission_number = ?

        `;


        db.query(

            sql,

            [admissionNumber],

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
// Get Next Admission Number
// ==========================================

const getNextAdmissionNumber = () => {

    return new Promise((resolve, reject) => {

        const sql = `

            SELECT
                MAX(student_id) AS lastId

            FROM students

        `;


        db.query(

            sql,

            (err, results) => {

                if (err) {

                    return reject(err);

                }


                const lastId =
                    results[0].lastId || 0;


                const nextNumber =
                    String(
                        lastId + 1
                    ).padStart(4, "0");


                const admissionNumber =
                    `SJPS26-${nextNumber}`;


                resolve(
                    admissionNumber
                );

            }

        );

    });

};


// ==========================================
// Create Student
// ==========================================

const createStudent = (
    studentData
) => {

    return new Promise((resolve, reject) => {

        db.beginTransaction((err) => {

            if (err) {

                return reject(err);

            }


            // ==========================================
            // 1. INSERT STUDENT
            // ==========================================

            const studentSql = `

                INSERT INTO students (

                    school_id,

                    admission_number,

                    first_name,
                    middle_name,
                    last_name,

                    date_of_birth,
                    gender,

                    udise_number,
                    emis_number,

                    photo_url,

                    blood_group,

                    father_name,
                    mother_name,

                    parent_phone,
                    parent_email,

                    address

                )

                VALUES (
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?,
                    ?
                )

            `;


            const studentValues = [

                studentData.school_id,

                studentData.admission_number,

                studentData.first_name,

                studentData.middle_name ||
                null,

                studentData.last_name ||
                null,

                studentData.date_of_birth,

                studentData.gender,

                studentData.udise_number ||
                null,

                studentData.emis_number ||
                null,

                studentData.photo_url ||
                null,

                studentData.blood_group ||
                null,

                studentData.father_name ||
                null,

                studentData.mother_name ||
                null,

                studentData.father_mobile ||
                studentData.mother_mobile ||
                null,

                studentData.father_email ||
                studentData.mother_email ||
                null,

                studentData.address ||
                null

            ];


            db.query(

                studentSql,

                studentValues,

                (
                    err,
                    studentResult
                ) => {

                    if (err) {

                        return db.rollback(
                            () => reject(err)
                        );

                    }


                    const studentId =
                        studentResult.insertId;


                    // ==========================================
                    // 2. INSERT PARENT DETAILS
                    // ==========================================

                    const parentSql = `

                        INSERT INTO student_parents (

                            school_id,

                            student_id,

                            father_name,
                            father_qualification,
                            father_occupation,
                            father_designation,
                            father_company,
                            father_mobile,
                            father_email,

                            mother_name,
                            mother_qualification,
                            mother_occupation,
                            mother_designation,
                            mother_company,
                            mother_mobile,
                            mother_email,

                            residential_address

                        )

                        VALUES (
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?,
                            ?
                        )

                    `;


                    const parentValues = [

                        studentData.school_id,

                        studentId,


                        // Father

                        studentData.father_name ||
                        null,

                        studentData.father_qualification ||
                        null,

                        studentData.father_occupation ||
                        null,

                        studentData.father_designation ||
                        null,

                        studentData.father_company ||
                        null,

                        studentData.father_mobile ||
                        null,

                        studentData.father_email ||
                        null,


                        // Mother

                        studentData.mother_name ||
                        null,

                        studentData.mother_qualification ||
                        null,

                        studentData.mother_occupation ||
                        null,

                        studentData.mother_designation ||
                        null,

                        studentData.mother_company ||
                        null,

                        studentData.mother_mobile ||
                        null,

                        studentData.mother_email ||
                        null,


                        // Address

                        studentData.residential_address ||

                        studentData.address ||

                        null

                    ];


                    db.query(

                        parentSql,

                        parentValues,

                        (err) => {

                            if (err) {

                                return db.rollback(
                                    () => reject(err)
                                );

                            }


                            // ==========================================
                            // 3. INSERT ENROLLMENT
                            // ==========================================

                            const enrollmentSql = `

                                INSERT INTO student_enrollments (

                                    school_id,

                                    student_id,

                                    academic_year_id,

                                    board_id,

                                    grade_id,

                                    section_id,

                                    roll_number,

                                    student_status

                                )

                                VALUES (
                                    ?,
                                    ?,
                                    ?,
                                    ?,
                                    ?,
                                    ?,
                                    ?,
                                    ?
                                )

                            `;


                            const enrollmentValues = [

                                studentData.school_id,

                                studentId,

                                studentData.academic_year_id,

                                studentData.board_id,

                                studentData.grade_id,

                                studentData.section_id,

                                studentData.roll_number ||
                                null,

                                "ACTIVE"

                            ];


                            db.query(

                                enrollmentSql,

                                enrollmentValues,

                                (err) => {

                                    if (err) {

                                        return db.rollback(
                                            () => reject(err)
                                        );

                                    }
// ==========================================
// Update Student - Transaction
// Updates:
// 1. students
// 2. student_parents
// 3. student_enrollments
// ==========================================

const updateStudent = (
    studentId,
    studentData
) => {

    return new Promise((resolve, reject) => {

        db.beginTransaction((err) => {

            if (err) {
                return reject(err);
            }


            // ==========================================
            // 1. UPDATE STUDENTS TABLE
            // ==========================================

            const studentSql = `

                UPDATE students

                SET

                    first_name = ?,
                    middle_name = ?,
                    last_name = ?,

                    date_of_birth = ?,
                    gender = ?,

                    udise_number = ?,
                    emis_number = ?,

                    photo_url = ?,
                    blood_group = ?,

                    father_name = ?,
                    mother_name = ?,

                    parent_phone = ?,
                    parent_email = ?,

                    address = ?

                WHERE student_id = ?

            `;


            const studentValues = [

                studentData.first_name,

                studentData.middle_name ||
                null,

                studentData.last_name ||
                null,

                studentData.date_of_birth,

                studentData.gender,

                studentData.udise_number ||
                null,

                studentData.emis_number ||
                null,

                studentData.photo_url ||
                null,

                studentData.blood_group ||
                null,

                studentData.father_name ||
                null,

                studentData.mother_name ||
                null,

                studentData.parent_phone ||
                null,

                studentData.parent_email ||
                null,

                studentData.address ||
                null,

                studentId

            ];


            db.query(

                studentSql,

                studentValues,

                (err) => {

                    if (err) {

                        return db.rollback(
                            () => reject(err)
                        );

                    }


                    // ==========================================
                    // 2. UPDATE STUDENT PARENTS TABLE
                    // ==========================================

                    const parentSql = `

                        UPDATE student_parents

                        SET

                            father_name = ?,
                            father_qualification = ?,
                            father_occupation = ?,
                            father_designation = ?,
                            father_company = ?,
                            father_mobile = ?,
                            father_email = ?,

                            mother_name = ?,
                            mother_qualification = ?,
                            mother_occupation = ?,
                            mother_designation = ?,
                            mother_company = ?,
                            mother_mobile = ?,
                            mother_email = ?,

                            residential_address = ?

                        WHERE student_id = ?

                    `;


                    const parentValues = [

                        studentData.father_name ||
                        null,

                        studentData.father_qualification ||
                        null,

                        studentData.father_occupation ||
                        null,

                        studentData.father_designation ||
                        null,

                        studentData.father_company ||
                        null,

                        studentData.father_mobile ||
                        null,

                        studentData.father_email ||
                        null,


                        studentData.mother_name ||
                        null,

                        studentData.mother_qualification ||
                        null,

                        studentData.mother_occupation ||
                        null,

                        studentData.mother_designation ||
                        null,

                        studentData.mother_company ||
                        null,

                        studentData.mother_mobile ||
                        null,

                        studentData.mother_email ||
                        null,


                        studentData.residential_address ||

                        studentData.address ||

                        null,


                        studentId

                    ];


                    db.query(

                        parentSql,

                        parentValues,

                        (err) => {

                            if (err) {

                                return db.rollback(
                                    () => reject(err)
                                );

                            }


                            // ==========================================
                            // 3. UPDATE STUDENT ENROLLMENT
                            // ==========================================

                            const enrollmentSql = `

                                UPDATE student_enrollments

                                SET

                                    academic_year_id = ?,
                                    board_id = ?,
                                    grade_id = ?,
                                    section_id = ?,

                                    roll_number = ?,

                                    student_status = ?

                                WHERE student_id = ?

                            `;


                            const enrollmentValues = [

                                studentData.academic_year_id,

                                studentData.board_id,

                                studentData.grade_id,

                                studentData.section_id,

                                studentData.roll_number ||
                                null,

                                studentData.student_status ||
                                "ACTIVE",

                                studentId

                            ];


                            db.query(

                                enrollmentSql,

                                enrollmentValues,

                                (err) => {

                                    if (err) {

                                        return db.rollback(
                                            () => reject(err)
                                        );

                                    }


                                    // ==========================================
                                    // COMMIT TRANSACTION
                                    // ==========================================

                                    db.commit(

                                        (err) => {

                                            if (err) {

                                                return db.rollback(
                                                    () => reject(err)
                                                );

                                            }


                                            resolve({

                                                student_id:
                                                    studentId,

                                                message:
                                                    "Student updated successfully"

                                            });

                                        }

                                    );

                                }

                            );

                        }

                    );

                }

            );

        });

    });

};

                                    // ==========================================
                                    // 4. COMMIT TRANSACTION
                                    // ==========================================

                                    db.commit(

                                        (err) => {

                                            if (err) {

                                                return db.rollback(
                                                    () => reject(err)
                                                );

                                            }


                                            resolve({

                                                student_id:
                                                    studentId,

                                                admission_number:
                                                    studentData.admission_number

                                            });

                                        }

                                    );

                                }

                            );

                        }

                    );

                }

            );

        });

    });

};

// ==========================================
// Update Student
// ==========================================

const updateStudent = (
    studentId,
    studentData
) => {

    return new Promise((resolve, reject) => {

        db.beginTransaction((err) => {

            if (err) {

                return reject(err);

            }


            // ==========================================
            // 1. UPDATE STUDENTS TABLE
            // ==========================================

            const studentSql = `

                UPDATE students

                SET

                    first_name = ?,
                    middle_name = ?,
                    last_name = ?,

                    date_of_birth = ?,
                    gender = ?,

                    udise_number = ?,
                    emis_number = ?,

                    photo_url = ?,

                    blood_group = ?,

                    father_name = ?,
                    mother_name = ?,

                    parent_phone = ?,
                    parent_email = ?,

                    address = ?

                WHERE student_id = ?

            `;


            const studentValues = [

                studentData.first_name,

                studentData.middle_name ||
                null,

                studentData.last_name ||
                null,

                studentData.date_of_birth,

                studentData.gender,

                studentData.udise_number ||
                null,

                studentData.emis_number ||
                null,

                studentData.photo_url ||
                null,

                studentData.blood_group ||
                null,

                studentData.father_name ||
                null,

                studentData.mother_name ||
                null,

                studentData.father_mobile ||
                studentData.mother_mobile ||
                null,

                studentData.father_email ||
                studentData.mother_email ||
                null,

                studentData.address ||
                null,

                studentId

            ];


            db.query(

                studentSql,

                studentValues,

                (err) => {

                    if (err) {

                        return db.rollback(
                            () => reject(err)
                        );

                    }


                    // ==========================================
                    // 2. UPDATE PARENT DETAILS
                    // ==========================================

                    const parentSql = `

                        UPDATE student_parents

                        SET

                            father_name = ?,
                            father_qualification = ?,
                            father_occupation = ?,
                            father_designation = ?,
                            father_company = ?,
                            father_mobile = ?,
                            father_email = ?,

                            mother_name = ?,
                            mother_qualification = ?,
                            mother_occupation = ?,
                            mother_designation = ?,
                            mother_company = ?,
                            mother_mobile = ?,
                            mother_email = ?,

                            residential_address = ?

                        WHERE student_id = ?

                    `;


                    const parentValues = [

                        studentData.father_name ||
                        null,

                        studentData.father_qualification ||
                        null,

                        studentData.father_occupation ||
                        null,

                        studentData.father_designation ||
                        null,

                        studentData.father_company ||
                        null,

                        studentData.father_mobile ||
                        null,

                        studentData.father_email ||
                        null,


                        studentData.mother_name ||
                        null,

                        studentData.mother_qualification ||
                        null,

                        studentData.mother_occupation ||
                        null,

                        studentData.mother_designation ||
                        null,

                        studentData.mother_company ||
                        null,

                        studentData.mother_mobile ||
                        null,

                        studentData.mother_email ||
                        null,


                        studentData.residential_address ||

                        studentData.address ||

                        null,


                        studentId

                    ];


                    db.query(

                        parentSql,

                        parentValues,

                        (err) => {

                            if (err) {

                                return db.rollback(
                                    () => reject(err)
                                );

                            }


                            // ==========================================
                            // 3. UPDATE ENROLLMENT
                            // ==========================================

                            const enrollmentSql = `

                                UPDATE student_enrollments

                                SET

                                    academic_year_id = ?,
                                    board_id = ?,
                                    grade_id = ?,
                                    section_id = ?,

                                    roll_number = ?,

                                    student_status = ?

                                WHERE student_id = ?

                            `;


                            const enrollmentValues = [

                                studentData.academic_year_id,

                                studentData.board_id,

                                studentData.grade_id,

                                studentData.section_id,

                                studentData.roll_number ||
                                null,

                                studentData.student_status ||
                                "ACTIVE",

                                studentId

                            ];


                            db.query(

                                enrollmentSql,

                                enrollmentValues,

                                (err) => {

                                    if (err) {

                                        return db.rollback(
                                            () => reject(err)
                                        );

                                    }


                                    // ==========================================
                                    // 4. COMMIT TRANSACTION
                                    // ==========================================

                                    db.commit(

                                        (err) => {

                                            if (err) {

                                                return db.rollback(
                                                    () => reject(err)
                                                );

                                            }


                                            resolve({

                                                student_id:
                                                    studentId,

                                                message:
                                                    "Student updated successfully"

                                            });

                                        }

                                    );

                                }

                            );

                        }

                    );

                }

            );

        });

    });

};

// ==========================================
// EXPORTS
// ==========================================

module.exports = {

    getStudents,

    getStudentById,

    searchStudents,

    checkAdmissionNumberExists,

    getNextAdmissionNumber,

    createStudent,

    updateStudent

};
