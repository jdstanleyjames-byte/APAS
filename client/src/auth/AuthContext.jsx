import { createContext, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";

const AuthContext = createContext(null);
const API_URL = "http://localhost:3000/api/v1/auth";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const clearSession = (message = "Your session has expired. Please sign in again.") => {
        localStorage.removeItem("apas_session_token");
        sessionStorage.setItem("apas_auth_message", message);
        setUser(null);
    };
    const refresh = async () => {
        if (!localStorage.getItem("apas_session_token")) { setLoading(false); return; }
        try { const response = await axios.get(`${API_URL}/me`); setUser(response.data.data); }
        catch { clearSession(); }
        finally { setLoading(false); }
    };
    useEffect(() => { refresh(); }, []);
    useEffect(() => {
        const onExpired = () => clearSession();
        window.addEventListener("apas:session-expired", onExpired);
        return () => window.removeEventListener("apas:session-expired", onExpired);
    }, []);
    const logout = async () => {
        try { await axios.post(`${API_URL}/logout`); } finally { clearSession("You have been signed out."); }
    };
    const value = useMemo(() => ({ user, loading, refresh, logout, setUser }), [user, loading]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
