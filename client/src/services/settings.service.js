import axios from "axios";

const API_URL =
    "http://localhost:3000/api/settings";


// ==========================================
// GET ACADEMIC YEARS
// ==========================================

export const getAcademicYears = async () => {

    const response =
        await axios.get(
            `${API_URL}/academic-years`
        );

    return response.data;

};


// ==========================================
// GET BOARDS
// ==========================================

export const getBoards = async () => {

    const response =
        await axios.get(
            "http://localhost:3000/api/boards"
        );

    return response.data;

};


// ==========================================
// GET GRADES
// ==========================================

export const getGrades = async () => {

    const response =
        await axios.get(
            "http://localhost:3000/api/grades"
        );

    return response.data;

};


// ==========================================
// GET GRADES BY BOARD
// ==========================================

export const getGradesByBoard = async (
    boardId
) => {

    const response =
        await axios.get(
            `http://localhost:3000/api/boards/${boardId}/grades`
        );

    return response.data;

};