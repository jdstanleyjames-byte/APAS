import { useEffect, useState } from "react";
import {
    Alert, Box, Button, CircularProgress, Divider, Grid, Paper, TextField, Typography
} from "@mui/material";
import { getSchoolProfile, updateSchoolProfile } from "../../services/school.service";
import { useSchool } from "../../school/SchoolContext";

const initialProfile = {
    school_name: "", legal_name: "", education_board: "", email: "", website: "", phone: "",
    registration_number: "", address: "", motto: "", logo_url: "", brand_primary_color: "#1E5AA8",
    brand_secondary_color: "#F5A623", timezone: "Asia/Kolkata", school_code: "", active_academic_year: ""
};

const SchoolProfileForm = () => {
    const { refreshSchool } = useSchool();
    const [profile, setProfile] = useState(initialProfile);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await getSchoolProfile();
                setProfile({ ...initialProfile, ...(response.data || {}) });
            } catch (err) {
                setError(err?.response?.data?.message || "Unable to load the school profile.");
            } finally {
                setLoading(false);
            }
        };
        void fetchProfile();
    }, []);

    const changeField = (event) => {
        const { name, value } = event.target;
        setProfile((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");
        if (!profile.school_name.trim() || !profile.timezone.trim()) {
            setError("School name and timezone are required.");
            return;
        }
        try {
            setSaving(true);
            const response = await updateSchoolProfile(profile);
            setProfile({ ...initialProfile, ...(response.data || {}) });
            await refreshSchool();
            setSuccess("School profile saved successfully.");
        } catch (err) {
            const fieldErrors = err?.response?.data?.data?.errors;
            setError(fieldErrors ? Object.values(fieldErrors)[0] : err?.response?.data?.message || "Unable to save the school profile.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}><CircularProgress /></Box>;

    const fields = [
        ["school_name", "School Name", 12, true], ["legal_name", "Legal Name", 6], ["education_board", "Education Board", 6],
        ["email", "School Email", 6, false, "email"], ["phone", "Phone", 6], ["website", "Website", 6],
        ["registration_number", "Registration Number", 6], ["motto", "Motto", 12]
    ];

    return <Paper elevation={2} sx={{ p: 3 }}>
        <Typography variant="h5" fontWeight="bold" sx={{ mb: 1 }}>School Profile</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Manage the information and branding used across this school’s APAS workspace.</Typography>
        <Divider sx={{ mb: 3 }} />
        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>{success}</Alert>}
        <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={2}>
                <Grid item xs={12} md={6}><TextField fullWidth label="School Code" value={profile.school_code} disabled helperText="Assigned when the school tenant is created." /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth label="Current Academic Year" value={profile.active_academic_year || "No active academic year"} disabled helperText="Managed in Academic Years to preserve history." /></Grid>
                {fields.map(([name, label, xs, required, type]) => <Grid item xs={12} md={xs === 12 ? 12 : 6} key={name}><TextField fullWidth required={Boolean(required)} name={name} type={type || "text"} label={label} value={profile[name] || ""} onChange={changeField} disabled={saving} /></Grid>)}
                <Grid item xs={12}><TextField fullWidth multiline minRows={3} name="address" label="School Address" value={profile.address || ""} onChange={changeField} disabled={saving} /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth name="logo_url" label="Logo URL" placeholder="https://example.edu/logo.png" value={profile.logo_url || ""} onChange={changeField} disabled={saving} helperText="Use a secure public HTTPS image address." /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth required name="timezone" label="Timezone" value={profile.timezone || ""} onChange={changeField} disabled={saving} helperText="Example: Asia/Kolkata" /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth name="brand_primary_color" label="Primary Brand Color" value={profile.brand_primary_color || ""} onChange={changeField} disabled={saving} inputProps={{ maxLength: 7 }} helperText="Six-digit hex, for example #1E5AA8." /></Grid>
                <Grid item xs={12} md={6}><TextField fullWidth name="brand_secondary_color" label="Secondary Brand Color" value={profile.brand_secondary_color || ""} onChange={changeField} disabled={saving} inputProps={{ maxLength: 7 }} helperText="Six-digit hex, for example #F5A623." /></Grid>
                <Grid item xs={12}><Box sx={{ borderLeft: `8px solid ${profile.brand_primary_color || "#1E5AA8"}`, bgcolor: profile.brand_secondary_color || "#F5A623", borderRadius: 1, p: 2 }}><Typography fontWeight="bold">{profile.school_name || "School name"}</Typography><Typography variant="body2">{profile.motto || "Brand preview"}</Typography></Box></Grid>
                <Grid item xs={12}><Box sx={{ display: "flex", justifyContent: "flex-end" }}><Button type="submit" variant="contained" disabled={saving}>{saving ? <CircularProgress size={24} color="inherit" /> : "Save School Profile"}</Button></Box></Grid>
            </Grid>
        </Box>
    </Paper>;
};

export default SchoolProfileForm;
