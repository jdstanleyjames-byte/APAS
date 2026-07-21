import axios from "axios";

const API_URL = "http://localhost:3000/api/dashboard";

export const getDashboardSummary = async () => {
    console.log("Calling API...");

    const response = await axios.get(`${API_URL}/summary`);

    console.log(response);

    return response.data;
};