import React from "react";
import ReactDOM from "react-dom/client";
import axios from "axios";

import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

import theme from "./styles/theme";

import App from "./App";
import { AuthProvider } from "./auth/AuthContext";
import { SchoolProvider } from "./school/SchoolContext";
import { clearCsrfToken, ensureCsrfToken, getCsrfToken } from "./api/csrf";

axios.defaults.withCredentials = true;
axios.interceptors.request.use(async (config) => {
    if (!["get", "head", "options"].includes((config.method || "get").toLowerCase())) {
        const token = getCsrfToken() || await ensureCsrfToken();
        config.headers["X-CSRF-Token"] = token;
    }
    return config;
});
axios.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 403 && /security token/i.test(error.response?.data?.message || "")) clearCsrfToken();
    if (error.response?.status === 401 && !error.config?.url?.includes("/auth/login")) window.dispatchEvent(new Event("apas:session-expired"));
    return Promise.reject(error);
});

ReactDOM.createRoot(document.getElementById("root")).render(

    <React.StrictMode>

        <ThemeProvider theme={theme}>

            <CssBaseline />

            <AuthProvider><SchoolProvider><App /></SchoolProvider></AuthProvider>

        </ThemeProvider>

    </React.StrictMode>

);
