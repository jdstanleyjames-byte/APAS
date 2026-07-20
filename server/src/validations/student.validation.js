const validateStudent = (data) => {

    const errors = [];

    if (!data.admission_number) {
        errors.push("Admission Number is required");
    }

    if (!data.first_name) {
        errors.push("First Name is required");
    }

    if (!data.date_of_birth) {
        errors.push("Date of Birth is required");
    }

    if (!data.gender) {
        errors.push("Gender is required");
    }

    if (!data.academic_year_id) {
        errors.push("Academic Year is required");
    }

    if (!data.board_id) {
        errors.push("Board is required");
    }

    if (!data.grade_id) {
        errors.push("Grade is required");
    }

    if (!data.section_id) {
        errors.push("Section is required");
    }

    return errors;

};

module.exports = {
    validateStudent
};