import axios from "axios";

const API_URL =
    "http://localhost:3000/api/sections";


// ==========================================
// GET ALL SECTIONS
// ==========================================

export const getAllSections = async () => {

    const response = await axios.get(
        API_URL
    );

    return response.data;

};


// ==========================================
// GET SECTIONS BY GRADE
// ==========================================

export const getSectionsByGrade = async (
    gradeId
) => {

    const response = await axios.get(
        `${API_URL}/grade/${gradeId}`
    );

    return response.data;

};


// ==========================================
// CREATE NEW SECTION
// ==========================================

export const createSection = async (
    gradeId,
    sectionName
) => {

    const response = await axios.post(
        API_URL,
        {
            grade_id: gradeId,
            section_name: sectionName
        }
    );

    return response.data;

};


// ==========================================
// UPDATE SECTION ACTIVE STATUS
// ==========================================

export const updateSectionStatus = async (
    sectionId,
    isActive
) => {

    const response = await axios.put(
        `${API_URL}/${sectionId}/status`,
        {
            is_active: isActive
        }
    );

    return response.data;

};