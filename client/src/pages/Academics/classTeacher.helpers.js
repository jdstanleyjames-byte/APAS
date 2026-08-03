export const availableSections = (sections = [], classId, academicYearId) => sections.filter((section) => (
    section.status === "ACTIVE"
    && String(section.class_id) === String(classId)
    && String(section.academic_year_id) === String(academicYearId)
));

export const assignmentIsReadOnly = (assignment) => assignment?.status === "ARCHIVED";
