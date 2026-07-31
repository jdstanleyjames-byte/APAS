import React from "react";
import ReactDOM from "react-dom/client";
import axios from "axios";

import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

import theme from "./styles/theme";

import App from "./App";
import { AuthProvider } from "./auth/AuthContext";

const csrfToken = () => document.cookie.split("; ").find((cookie) => cookie.startsWith("apas_csrf="))?.split("=")[1];
axios.defaults.withCredentials = true;
axios.interceptors.request.use((config) => {
    if (!["get", "head", "options"].includes((config.method || "get").toLowerCase())) {
        const token = csrfToken();
        if (token) config.headers["X-CSRF-Token"] = decodeURIComponent(token);
    }
    return config;
});
axios.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes("/auth/login")) window.dispatchEvent(new Event("apas:session-expired"));
    return Promise.reject(error);
});

ReactDOM.createRoot(document.getElementById("root")).render(

    <React.StrictMode>

        <ThemeProvider theme={theme}>

            <CssBaseline />

            <AuthProvider><App /></AuthProvider>

        </ThemeProvider>

    </React.StrictMode>

);
