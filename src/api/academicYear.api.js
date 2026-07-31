const API_BASE_URL = "http://localhost:3000/api";

// ==========================================
// GET ALL ACADEMIC YEARS
// ==========================================

export const getAcademicYears = async () => {

    const response = await fetch(
        `${API_BASE_URL}/academic-years`
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            "Failed to fetch academic years"
        );
    }

    return data;

};


// ==========================================
// GET ACTIVE ACADEMIC YEAR
// ==========================================

export const getActiveAcademicYear = async () => {

    const response = await fetch(
        `${API_BASE_URL}/academic-years/active`
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            "Failed to fetch active academic year"
        );
    }

    return data;

};


// ==========================================
// GET ACADEMIC YEAR BY ID
// ==========================================

export const getAcademicYearById = async (
    id
) => {

    const response = await fetch(
        `${API_BASE_URL}/academic-years/${id}`
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            "Failed to fetch academic year"
        );
    }

    return data;

};


// ==========================================
// CREATE ACADEMIC YEAR
// ==========================================

export const createAcademicYear = async (
    academicYearData
) => {

    const response = await fetch(
        `${API_BASE_URL}/academic-years`,
        {
            method: "POST",

            headers: {
                "Content-Type":
                    "application/json"
            },

            body: JSON.stringify(
                academicYearData
            )
        }
    );

    const data =
        await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            "Failed to create academic year"
        );
    }

    return data;

};


// ==========================================
// UPDATE ACADEMIC YEAR
// ==========================================

export const updateAcademicYear = async (
    id,
    academicYearData
) => {

    const response = await fetch(
        `${API_BASE_URL}/academic-years/${id}`,
        {
            method: "PUT",

            headers: {
                "Content-Type":
                    "application/json"
            },

            body: JSON.stringify(
                academicYearData
            )
        }
    );

    const data =
        await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            "Failed to update academic year"
        );
    }

    return data;

};


// ==========================================
// ACTIVATE ACADEMIC YEAR
// ==========================================

export const activateAcademicYear = async (
    id
) => {

    const response = await fetch(
        `${API_BASE_URL}/academic-years/${id}/activate`,
        {
            method: "PUT"
        }
    );

    const data =
        await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            "Failed to activate academic year"
        );
    }

    return data;

};