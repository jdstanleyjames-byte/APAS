const sectionService = require("../services/section.service");
const sendResponse = require("../utils/response");


// ==========================================
// Get All Sections
// ==========================================

const getAllSections = async (req, res) => {

    try {

        const sections =
            await sectionService.getAllSections();

        return sendResponse(
            res,
            200,
            true,
            "Sections fetched successfully",
            sections
        );

    } catch (err) {

        console.log(
            "Get All Sections Error:",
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
// Get Sections By Grade
// ==========================================

const getSectionsByGrade = async (req, res) => {

    try {

        const gradeId =
            req.params.gradeId;


        if (!gradeId) {

            return sendResponse(
                res,
                400,
                false,
                "Grade ID is required",
                null
            );

        }


        const sections =
            await sectionService.getSectionsByGrade(
                gradeId
            );


        return sendResponse(
            res,
            200,
            true,
            "Sections fetched successfully",
            sections
        );

    } catch (err) {

        console.log(
            "Get Sections By Grade Error:",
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
// Create Section
// ==========================================

const createSection = async (req, res) => {

    try {

        const {
            grade_id,
            section_name
        } = req.body;


        // ==========================================
        // VALIDATION
        // ==========================================

        if (
            !grade_id ||
            !section_name
        ) {

            return sendResponse(
                res,
                400,
                false,
                "Grade ID and section name are required",
                null
            );

        }


        // ==========================================
        // CLEAN SECTION NAME
        // ==========================================

        const cleanedSectionName =
            String(section_name)
                .trim()
                .toUpperCase();


        if (
            cleanedSectionName.length === 0
        ) {

            return sendResponse(
                res,
                400,
                false,
                "Section name cannot be empty",
                null
            );

        }


        // ==========================================
        // CHECK DUPLICATE
        // ==========================================

        const exists =
            await sectionService.checkSectionExists(
                grade_id,
                cleanedSectionName
            );


        if (exists) {

            return sendResponse(
                res,
                409,
                false,
                "This section already exists for the selected grade",
                null
            );

        }


        // ==========================================
        // CREATE SECTION
        // ==========================================

        const section =
            await sectionService.createSection(
                grade_id,
                cleanedSectionName
            );


        return sendResponse(
            res,
            201,
            true,
            "Section created successfully",
            section
        );

    } catch (err) {

        console.log(
            "Create Section Error:",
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
// Update Section Status
// ==========================================

const updateSectionStatus = async (req, res) => {

    try {

        const sectionId =
            req.params.id;


        const {
            is_active
        } = req.body;


        // ==========================================
        // VALIDATION
        // ==========================================

        if (
            is_active === undefined
        ) {

            return sendResponse(
                res,
                400,
                false,
                "Section status is required",
                null
            );

        }


        // ==========================================
        // UPDATE STATUS
        // ==========================================

        const updated =
            await sectionService.updateSectionStatus(
                sectionId,
                is_active ? 1 : 0
            );


        if (!updated) {

            return sendResponse(
                res,
                404,
                false,
                "Section not found",
                null
            );

        }


        return sendResponse(
            res,
            200,
            true,
            "Section status updated successfully",
            null
        );

    } catch (err) {

        console.log(
            "Update Section Status Error:",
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

    getAllSections,

    getSectionsByGrade,

    createSection,

    updateSectionStatus

};