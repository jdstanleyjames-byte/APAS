import { useEffect, useState } from "react";
import axios from "axios";
import { Alert, Box, Button, CircularProgress, Paper, TextField, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { ensureCsrfToken } from "../../api/csrf";

function AccessPage({ setup = false }) {
    const navigate = useNavigate();
    const { refresh } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [form, setForm] = useState({ full_name: "Stan", email: "jdstanleyjames@gmail.com", password: "", confirm: "" });
    const [notice] = useState(() => { const message=sessionStorage.getItem("apas_auth_message"); sessionStorage.removeItem("apas_auth_message"); return message; });

    useEffect(() => {
        const initialise = async () => {
            try {
                await ensureCsrfToken();
                if (setup) {
                    const response = await axios.get("http://localhost:3000/api/v1/auth/setup-status");
                    if (!response.data.data.setup_required) navigate("/login", { replace: true });
                }
            } catch { setError(setup ? "Unable to check initial setup status." : "Unable to start secure sign-in."); }
            finally { setLoading(false); }
        };
        void initialise();
    }, [navigate, setup]);

    const submit = async (event) => {
        event.preventDefault(); setError("");
        if (setup && form.password !== form.confirm) return setError("Passwords do not match.");
        try {
            setLoading(true);
            const endpoint = setup ? "initial-setup" : "login";
            const payload = setup ? { full_name: form.full_name, email: form.email, password: form.password } : { email: form.email, password: form.password };
            await axios.post(`http://localhost:3000/api/v1/auth/${endpoint}`, payload);
            await refresh();
            navigate("/", { replace: true });
        } catch (requestError) { setError(requestError.response?.data?.message || "Unable to continue."); }
        finally { setLoading(false); }
    };

    return <Box sx={{ minHeight:"100vh", display:"grid", placeItems:"center", p:2, backgroundColor:"#f4f7fb" }}><Paper component="form" onSubmit={submit} sx={{ p:4, width:"100%", maxWidth:440 }}>
        <Typography variant="h4" fontWeight="bold">APAS</Typography><Typography color="text.secondary" sx={{ mb:3 }}>{setup ? "Create the first School Administrator account." : "Sign in to APAS."}</Typography>
        {notice && <Alert severity="info" sx={{ mb:2 }}>{notice}</Alert>}{error && <Alert severity="error" sx={{ mb:2 }}>{error}</Alert>}
        {loading && setup ? <Box sx={{ display:"flex", justifyContent:"center", p:3 }}><CircularProgress /></Box> : <>
            {setup && <TextField fullWidth required label="Administrator name" value={form.full_name} onChange={(e)=>setForm({...form,full_name:e.target.value})} sx={{mb:2}} />}
            <TextField fullWidth required type="email" label="Email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} sx={{mb:2}} />
            <TextField fullWidth required type="password" label="Password" helperText={setup ? "Use at least 12 characters." : undefined} value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} sx={{mb:2}} />
            {setup && <TextField fullWidth required type="password" label="Confirm password" value={form.confirm} onChange={(e)=>setForm({...form,confirm:e.target.value})} sx={{mb:3}} />}
            <Button fullWidth type="submit" variant="contained" disabled={loading}>{loading ? "Please wait..." : setup ? "Create administrator account" : "Sign in"}</Button>
        </>}
    </Paper></Box>;
}
export default AccessPage;
