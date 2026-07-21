const settingsService = require("../services/settings.service");
const sendResponse = require("../utils/response");

// ==============================
// Get Settings
// ==============================

const getSettings = async (req, res) => {

    try {

        const settings =
            await settingsService.getSettings();

        return sendResponse(
            res,
            200,
            true,
            "Settings fetched successfully",
            settings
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
// Update Setting
// ==============================

const updateSetting = async (req, res) => {

    try {

        const { setting_key, setting_value } = req.body;

        if (!setting_key || setting_value === undefined) {

            return sendResponse(
                res,
                400,
                false,
                "Setting key and value are required",
                null
            );

        }

        await settingsService.updateSetting(
            setting_key,
            setting_value
        );

        return sendResponse(
            res,
            200,
            true,
            "Setting updated successfully",
            null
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

const getAcademicYears = async (req, res) => {

    try {

        const years =
            await settingsService.getAcademicYears();

        sendResponse(
            res,
            200,
            true,
            "Academic years fetched successfully",
            years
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

module.exports = {
    getSettings,
    updateSetting,
    getAcademicYears
};