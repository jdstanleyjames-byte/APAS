import axios from "axios";

const CSRF_URL = "http://localhost:3000/api/v1/auth/csrf-token";
let activeToken = null;
let pendingRequest = null;

export const getCsrfToken = () => activeToken;

export const clearCsrfToken = () => {
    activeToken = null;
};

export const ensureCsrfToken = async () => {
    if (activeToken) return activeToken;
    if (!pendingRequest) {
        pendingRequest = axios.get(CSRF_URL, { withCredentials: true })
            .then((response) => {
                const token = response?.data?.data?.csrf_token;
                if (!token || typeof token !== "string") throw new Error("The server did not provide a valid security token.");
                activeToken = token;
                return activeToken;
            })
            .finally(() => { pendingRequest = null; });
    }
    return pendingRequest;
};
