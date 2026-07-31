import axios from "axios";

const SCHOOL_PROFILE_URL = "http://localhost:3000/api/v1/school/profile";

export const getSchoolProfile = async () => {
    const response = await axios.get(SCHOOL_PROFILE_URL);
    return response.data;
};

export const updateSchoolProfile = async (profile) => {
    const response = await axios.put(SCHOOL_PROFILE_URL, profile);
    return response.data;
};
