import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { clearCsrfToken } from "../api/csrf";

const AuthContext = createContext(null);
const API_URL = "http://localhost:3000/api/v1/auth";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const clearSession = (message = "Your session has expired. Please sign in again.") => {
        sessionStorage.setItem("apas_auth_message", message);
        setUser(null);
    };
    const refresh = async () => {
        try { const response = await axios.get(`${API_URL}/me`); setUser(response.data.data); }
        catch (error) { if (error.response?.status === 401) setUser(null); else clearSession("Unable to verify your session. Please sign in again."); }
        finally { setLoading(false); }
    };
    useEffect(() => {
        const bootstrapSession = async () => {
            try {
                const response = await axios.get(`${API_URL}/me`);
                setUser(response.data.data);
            } catch (error) {
                if (error.response?.status === 401) setUser(null);
                else clearSession("Unable to verify your session. Please sign in again.");
            } finally {
                setLoading(false);
            }
        };
        void bootstrapSession();
    }, []);
    useEffect(() => {
        const onExpired = () => clearSession();
        window.addEventListener("apas:session-expired", onExpired);
        return () => window.removeEventListener("apas:session-expired", onExpired);
    }, []);
    const logout = async () => {
        try { await axios.post(`${API_URL}/logout`); } finally { clearCsrfToken(); clearSession("You have been signed out."); }
    };
    const value = { user, loading, refresh, logout, setUser };
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
