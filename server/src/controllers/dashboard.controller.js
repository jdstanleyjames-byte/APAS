const dashboardService = require("../services/dashboard.service");

const sendResponse = require("../utils/sendResponse");

// ==============================
// GET DASHBOARD SUMMARY
// ==============================

const getDashboardSummary = async (req, res) => {

    try {

        const summary =
            await dashboardService.getDashboardSummary();

        return sendResponse(
            res,
            200,    
            true,
            "Dashboard summary fetched successfully",
            summary
        );

    } catch (error) {

        console.error(error);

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

    getDashboardSummary

};