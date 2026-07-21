import axios from "axios";

const API_URL = "http://localhost:3000/api/students";


// ==========================================
// Get Next Admission Number
// ==========================================

export const getNextAdmissionNumber = async () => {

    const response = await axios.get(
        `${API_URL}/next-admission-number`
    );

    return response.data;

};


// ==========================================
// Create Student
// ==========================================

export const createStudent = async (studentData) => {

    const response = await axios.post(
        API_URL,
        studentData
    );

    return response.data;

};