const db = require("../config/database");

// ==============================
// Get All Settings
// ==============================

const getSettings = () => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT
                setting_key,
                setting_value
            FROM settings
            ORDER BY setting_key
        `;

        db.query(sql, (err, results) => {

            if (err) {
                return reject(err);
            }

            resolve(results);

        });

    });

};

// ==============================
// Update Setting
// ==============================

const updateSetting = (key, value) => {

    return new Promise((resolve, reject) => {

        const sql = `
            UPDATE settings
            SET setting_value = ?
            WHERE setting_key = ?
        `;

        db.query(sql, [value, key], (err) => {

            if (err) {
                return reject(err);
            }

            resolve();

        });

    });

};

const getSetting = (key) => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT setting_value
            FROM settings
            WHERE setting_key = ?
        `;

        db.query(sql, [key], (err, results) => {

            if (err) {
                return reject(err);
            }

            if (results.length === 0) {
                return resolve(null);
            }

            resolve(results[0].setting_value);

        });

    });

};

// ==========================================
// Get Academic Years
// ==========================================

const getAcademicYears = () => {

    return new Promise((resolve, reject) => {

        const sql = `
            SELECT
                academic_year_id,
                academic_year
            FROM academic_years
            ORDER BY academic_year DESC
        `;

        db.query(sql, (err, results) => {

            if (err) return reject(err);

            resolve(results);

        });

    });

};  

module.exports = {
    getSettings,
    getSetting,
    updateSetting,
    getAcademicYears
};