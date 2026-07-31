import { Navigate, useLocation } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import { useAuth } from "./AuthContext";

export function RequireAuth({ children }) {
    const { user, loading } = useAuth(); const location = useLocation();
    if (loading) return <Box sx={{ minHeight:"100vh", display:"grid", placeItems:"center" }}><CircularProgress /></Box>;
    return user ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}
export function PublicOnly({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <Box sx={{ minHeight:"100vh", display:"grid", placeItems:"center" }}><CircularProgress /></Box>;
    return user ? <Navigate to="/" replace /> : children;
}
