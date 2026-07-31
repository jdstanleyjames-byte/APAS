import React from "react";
import ReactDOM from "react-dom/client";
import axios from "axios";

import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

import theme from "./styles/theme";

import App from "./App";
import { AuthProvider } from "./auth/AuthContext";

axios.interceptors.request.use((config) => {
    const token = localStorage.getItem("apas_session_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    config.headers["x-school-code"] = import.meta.env.VITE_APAS_SCHOOL_CODE || "SJPS-OMALUR";
    return config;
});
axios.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 401 && localStorage.getItem("apas_session_token")) window.dispatchEvent(new Event("apas:session-expired"));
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
