const db = require("../config/database");


// ==========================================
// Format MySQL Date
// ==========================================

const formatDate = (date) => {

    if (!date) {
        return null;
    }

    // MySQL DATE may be returned as a string
    if (typeof date === "string") {
        return date.substring(0, 10);
    }

    // Fallback for Date objects
    return date
        .toISOString()
        .substring(0, 10);

};


// ==========================================
// Format Academic Year Object
// ==========================================

const formatAcademicYear = (year) => {

    if (!year) {
        return null;
    }

    return {

        ...year,

        start_date:
            formatDate(
                year.start_date
            ),

        end_date:
            formatDate(
                year.end_date
            )

    };

};


// ==========================================
// Get All Academic Years
// ==========================================

const getAllAcademicYears = () => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT
                academic_year_id,
                academic_year,
                start_date,
                end_date,
                is_active
            FROM academic_years
            ORDER BY start_date DESC
        `;

        db.query(
            sql,
            (err, results) => {

                if (err) {
                    return reject(err);
                }

                resolve(
                    results.map(
                        formatAcademicYear
                    )
                );

            }
        );

    });

};


// ==========================================
// Get Active Academic Year
// ==========================================

const getActiveAcademicYear = () => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT
                academic_year_id,
                academic_year,
                start_date,
                end_date,
                is_active
            FROM academic_years
            WHERE is_active = 1
            LIMIT 1
        `;

        db.query(
            sql,
            (err, results) => {

                if (err) {
                    return reject(err);
                }

                resolve(

                    results.length > 0

                        ? formatAcademicYear(
                            results[0]
                        )

                        : null

                );

            }
        );

    });

};


// ==========================================
// Get Academic Year By ID
// ==========================================

const getAcademicYearById = (
    academicYearId
) => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT
                academic_year_id,
                academic_year,
                start_date,
                end_date,
                is_active
            FROM academic_years
            WHERE academic_year_id = ?
        `;

        db.query(
            sql,
            [academicYearId],
            (err, results) => {

                if (err) {
                    return reject(err);
                }

                resolve(

                    results.length > 0

                        ? formatAcademicYear(
                            results[0]
                        )

                        : null

                );

            }
        );

    });

};


// ==========================================
// Create Academic Year
// ==========================================

const createAcademicYear = (
    academicYear,
    startDate,
    endDate,
    isActive = 0
) => {

    return new Promise((resolve, reject) => {

        const sql = `
            INSERT INTO academic_years (
                academic_year,
                start_date,
                end_date,
                is_active
            )
            VALUES (?, ?, ?, ?)
        `;

        db.query(
            sql,
            [
                academicYear,
                startDate,
                endDate,
                isActive
            ],
            (err, result) => {

                if (err) {
                    return reject(err);
                }

                resolve({

                    academic_year_id:
                        result.insertId,

                    academic_year:
                        academicYear,

                    start_date:
                        startDate,

                    end_date:
                        endDate,

                    is_active:
                        isActive

                });

            }
        );

    });

};


// ==========================================
// Check Duplicate Academic Year
// ==========================================

const checkAcademicYearExists = (
    academicYear
) => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT
                academic_year_id
            FROM academic_years
            WHERE academic_year = ?
            LIMIT 1
        `;

        db.query(
            sql,
            [academicYear],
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
// Update Academic Year
// ==========================================

const updateAcademicYear = (
    academicYearId,
    academicYear,
    startDate,
    endDate,
    isActive
) => {

    return new Promise((resolve, reject) => {

        const sql = `
            UPDATE academic_years

            SET
                academic_year = ?,
                start_date = ?,
                end_date = ?,
                is_active = ?

            WHERE academic_year_id = ?
        `;

        db.query(
            sql,
            [
                academicYear,
                startDate,
                endDate,
                isActive,
                academicYearId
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
// Set Active Academic Year
// ==========================================

const setActiveAcademicYear = (
    academicYearId
) => {

    return new Promise((resolve, reject) => {

        db.beginTransaction(
            (err) => {

                if (err) {
                    return reject(err);
                }


                // ==========================================
                // Deactivate All Academic Years
                // ==========================================

                const deactivateSql = `
                    UPDATE academic_years
                    SET is_active = 0
                `;


                db.query(
                    deactivateSql,
                    (err) => {

                        if (err) {

                            return db.rollback(
                                () => reject(err)
                            );

                        }


                        // ==========================================
                        // Activate Selected Academic Year
                        // ==========================================

                        const activateSql = `
                            UPDATE academic_years

                            SET is_active = 1

                            WHERE academic_year_id = ?
                        `;


                        db.query(
                            activateSql,
                            [academicYearId],
                            (err, result) => {

                                if (err) {

                                    return db.rollback(
                                        () => reject(err)
                                    );

                                }


                                if (
                                    result.affectedRows === 0
                                ) {

                                    return db.rollback(
                                        () => resolve(false)
                                    );

                                }


                                // ==========================================
                                // Commit Transaction
                                // ==========================================

                                db.commit(
                                    (err) => {

                                        if (err) {

                                            return db.rollback(
                                                () => reject(err)
                                            );

                                        }

                                        resolve(true);

                                    }
                                );

                            }
                        );

                    }
                );

            }
        );

    });

};


// ==========================================
// Export
// ==========================================

module.exports = {

    getAllAcademicYears,

    getActiveAcademicYear,

    getAcademicYearById,

    createAcademicYear,

    checkAcademicYearExists,

    updateAcademicYear,

    setActiveAcademicYear

};