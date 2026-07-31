import {
    getAcademicYears,
    getActiveAcademicYear,
    getAcademicYearById,
    createAcademicYear,
    updateAcademicYear,
    activateAcademicYear
} from "../api/academicYear.api";


// ==========================================
// GET ALL ACADEMIC YEARS
// ==========================================

export const fetchAcademicYears = async () => {

    return await getAcademicYears();

};


// ==========================================
// GET ACTIVE ACADEMIC YEAR
// ==========================================

export const fetchActiveAcademicYear = async () => {

    return await getActiveAcademicYear();

};


// ==========================================
// GET ACADEMIC YEAR BY ID
// ==========================================

export const fetchAcademicYearById = async (
    id
) => {

    return await getAcademicYearById(
        id
    );

};


// ==========================================
// CREATE ACADEMIC YEAR
// ==========================================

export const addAcademicYear = async (
    academicYearData
) => {

    return await createAcademicYear(
        academicYearData
    );

};


// ==========================================
// UPDATE ACADEMIC YEAR
// ==========================================

export const editAcademicYear = async (
    id,
    academicYearData
) => {

    return await updateAcademicYear(
        id,
        academicYearData
    );

};


// ==========================================
// ACTIVATE ACADEMIC YEAR
// ==========================================

export const setActiveAcademicYear = async (
    id
) => {

    return await activateAcademicYear(
        id
    );

};