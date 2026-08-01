const STATUSES = ["DRAFT", "ACTIVE", "CLOSED", "ARCHIVED"];

const toDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || "")) ? new Date(`${value}T00:00:00Z`) : null;

const validateAcademicYear = (input = {}) => {
    const errors = {};
    const academic_year = String(input.academic_year || "").trim();
    const start_date = String(input.start_date || "").trim();
    const end_date = String(input.end_date || "").trim();
    const description = String(input.description || "").trim() || null;
    if (!academic_year || academic_year.length > 20) errors.academic_year = "Academic year is required and must be 20 characters or fewer";
    if (!toDate(start_date)) errors.start_date = "Enter a valid start date";
    if (!toDate(end_date)) errors.end_date = "Enter a valid end date";
    if (!errors.start_date && !errors.end_date && toDate(end_date) <= toDate(start_date)) errors.end_date = "End date must be after start date";
    if (description?.length > 5000) errors.description = "Description must be 5,000 characters or fewer";
    return { valid: Object.keys(errors).length === 0, errors, value: { academic_year, start_date, end_date, description } };
};

module.exports = { STATUSES, validateAcademicYear };
