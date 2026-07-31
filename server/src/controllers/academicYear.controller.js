const academicYearService =
    require("../services/academicYear.service");

const sendResponse =
    require("../utils/response");


// ==========================================
// Get All Academic Years
// ==========================================

const getAllAcademicYears = async (
    req,
    res
) => {

    try {

        const academicYears =
            await academicYearService
                .getAllAcademicYears();

        return sendResponse(
            res,
            200,
            true,
            "Academic years fetched successfully",
            academicYears
        );

    } catch (err) {

        console.error(
            "Get Academic Years Error:",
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


// ==========================================
// Get Active Academic Year
// ==========================================

const getActiveAcademicYear = async (
    req,
    res
) => {

    try {

        const academicYear =
            await academicYearService
                .getActiveAcademicYear();

        if (!academicYear) {

            return sendResponse(
                res,
                404,
                false,
                "No active academic year found",
                null
            );

        }

        return sendResponse(
            res,
            200,
            true,
            "Active academic year fetched successfully",
            academicYear
        );

    } catch (err) {

        console.error(
            "Get Active Academic Year Error:",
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


// ==========================================
// Get Academic Year By ID
// ==========================================

const getAcademicYearById = async (
    req,
    res
) => {

    try {

        const academicYearId =
            req.params.id;


        const academicYear =
            await academicYearService
                .getAcademicYearById(
                    academicYearId
                );


        if (!academicYear) {

            return sendResponse(
                res,
                404,
                false,
                "Academic year not found",
                null
            );

        }


        return sendResponse(
            res,
            200,
            true,
            "Academic year fetched successfully",
            academicYear
        );

    } catch (err) {

        console.error(
            "Get Academic Year By ID Error:",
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


// ==========================================
// Create Academic Year
// ==========================================

const createAcademicYear = async (
    req,
    res
) => {

    try {

        const {

            academic_year,
            start_date,
            end_date,
            is_active

        } = req.body;


        // ==========================================
        // VALIDATION
        // ==========================================

        if (
            !academic_year ||
            !start_date ||
            !end_date
        ) {

            return sendResponse(
                res,
                400,
                false,
                "Academic year, start date and end date are required",
                null
            );

        }


        // ==========================================
        // VALIDATE DATE RANGE
        // ==========================================

        if (
            new Date(start_date) >=
            new Date(end_date)
        ) {

            return sendResponse(
                res,
                400,
                false,
                "Start date must be before end date",
                null
            );

        }


        // ==========================================
        // CLEAN ACADEMIC YEAR
        // ==========================================

        const cleanedAcademicYear =
            String(academic_year)
                .trim();


        // ==========================================
        // CHECK DUPLICATE
        // ==========================================

        const exists =
            await academicYearService
                .checkAcademicYearExists(
                    cleanedAcademicYear
                );


        if (exists) {

            return sendResponse(
                res,
                409,
                false,
                "Academic year already exists",
                null
            );

        }


        // ==========================================
        // CREATE
        // ==========================================

        const academicYear =
    await academicYearService
        .createAcademicYear(

            cleanedAcademicYear,

            start_date,

            end_date,

            (
                is_active === true ||
                is_active === 1
            ) ? 1 : 0

        );

        // ==========================================
        // IF CREATED AS ACTIVE
        // MAKE IT THE ONLY ACTIVE YEAR
        // ==========================================

        if (
            academicYear.is_active
        ) {

            await academicYearService
                .setActiveAcademicYear(
                    academicYear.academic_year_id
                );

        }


        return sendResponse(
            res,
            201,
            true,
            "Academic year created successfully",
            academicYear
        );

    } catch (err) {

        console.error(
            "Create Academic Year Error:",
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


// ==========================================
// Set Active Academic Year
// ==========================================

const setActiveAcademicYear = async (
    req,
    res
) => {

    try {

        const academicYearId =
            req.params.id;


        const academicYear =
            await academicYearService
                .getAcademicYearById(
                    academicYearId
                );


        if (!academicYear) {

            return sendResponse(
                res,
                404,
                false,
                "Academic year not found",
                null
            );

        }


        await academicYearService
            .setActiveAcademicYear(
                academicYearId
            );


        return sendResponse(
            res,
            200,
            true,
            "Academic year activated successfully",
            null
        );

    } catch (err) {

        console.error(
            "Set Active Academic Year Error:",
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


// ==========================================
// Update Academic Year
// ==========================================

const updateAcademicYear = async (
    req,
    res
) => {

    try {

        const academicYearId =
            req.params.id;

        const {
            academic_year,
            start_date,
            end_date
        } = req.body;


        // ==========================================
        // VALIDATION
        // ==========================================

        if (
            !academic_year ||
            !start_date ||
            !end_date
        ) {

            return sendResponse(
                res,
                400,
                false,
                "Academic year, start date and end date are required",
                null
            );

        }


        // ==========================================
        // CLEAN ACADEMIC YEAR
        // ==========================================

        const cleanedAcademicYear =
            String(
                academic_year
            ).trim();


        // ==========================================
        // VALIDATE DATE RANGE
        // ==========================================

        if (
            new Date(start_date) >=
            new Date(end_date)
        ) {

            return sendResponse(
                res,
                400,
                false,
                "Start date must be before end date",
                null
            );

        }


        // ==========================================
        // CHECK CURRENT ACADEMIC YEAR EXISTS
        // ==========================================

        const existing =
            await academicYearService
                .getAcademicYearById(
                    academicYearId
                );


        if (!existing) {

            return sendResponse(
                res,
                404,
                false,
                "Academic year not found",
                null
            );

        }


        // ==========================================
        // CHECK DUPLICATE ACADEMIC YEAR
        // ==========================================

        const duplicate =
            await academicYearService
                .checkAcademicYearExists(
                    cleanedAcademicYear
                );


        // ==========================================
        // PREVENT DUPLICATE
        // Ignore the current academic year itself
        // ==========================================

        if (
            duplicate &&
            String(existing.academic_year)
                .trim()
                .toLowerCase() !==
            cleanedAcademicYear
                .toLowerCase()
        ) {

            return sendResponse(
                res,
                409,
                false,
                "Academic year already exists",
                null
            );

        }


        // ==========================================
        // UPDATE ACADEMIC YEAR
        // ==========================================

        const updated =
            await academicYearService
                .updateAcademicYear(

                    academicYearId,

                    cleanedAcademicYear,

                    start_date,

                    end_date,

                    existing.is_active

                );


        // ==========================================
        // CHECK UPDATE RESULT
        // ==========================================

        if (!updated) {

            return sendResponse(
                res,
                400,
                false,
                "Academic year was not updated",
                null
            );

        }


        // ==========================================
        // GET UPDATED RECORD
        // ==========================================

        const updatedAcademicYear =
            await academicYearService
                .getAcademicYearById(
                    academicYearId
                );


        // ==========================================
        // SUCCESS
        // ==========================================

        return sendResponse(
            res,
            200,
            true,
            "Academic year updated successfully",
            updatedAcademicYear
        );


    } catch (err) {

        console.error(
            "Update Academic Year Error:",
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

// ==========================================
// Export
// ==========================================

module.exports = {

    getAllAcademicYears,

    getActiveAcademicYear,

    getAcademicYearById,

    createAcademicYear,

    setActiveAcademicYear,

    updateAcademicYear

};