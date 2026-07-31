import { useEffect, useState } from "react";
import axios from "axios";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";

const API_URL = "http://localhost:3000/api/students";

function StudentLifecycleDialog({ open, student, onClose, onSuccess }) {
    const [history, setHistory] = useState([]);
    const [action, setAction] = useState("WITHDRAWN");
    const [effectiveDate, setEffectiveDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!open || !student?.student_id) return;

        setError("");
        setReason("");
        setAction("WITHDRAWN");
        setEffectiveDate(new Date().toISOString().slice(0, 10));

        axios.get(`${API_URL}/${student.student_id}/enrollment-history`)
            .then((response) => setHistory(response.data?.data || []))
            .catch(() => setError("Unable to load enrollment history."));
    }, [open, student?.student_id]);

    const submit = async () => {
        if (!reason.trim()) {
            setError("Please enter a reason before saving this lifecycle action.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            await axios.post(`${API_URL}/${student.student_id}/lifecycle`, {
                event_type: action,
                effective_date: effectiveDate,
                reason: reason.trim(),
            });
            await onSuccess();
            onClose();
        } catch (requestError) {
            setError(requestError.response?.data?.message || "Unable to save this lifecycle action.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="md">
            <DialogTitle>Student Lifecycle - {student?.student_name || student?.admission_number}</DialogTitle>
            <DialogContent dividers>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Typography variant="subtitle2" sx={{ mb: 1 }}>Enrollment history</Typography>
                <Box sx={{ overflowX: "auto", mb: 3 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Academic year</TableCell>
                                <TableCell>Class</TableCell>
                                <TableCell>Section</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Current</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {history.length ? history.map((entry) => (
                                <TableRow key={entry.record_id}>
                                    <TableCell>{entry.academic_year}</TableCell>
                                    <TableCell>{entry.grade_name}</TableCell>
                                    <TableCell>{entry.section_name}</TableCell>
                                    <TableCell>{entry.student_status}</TableCell>
                                    <TableCell>{entry.is_current ? "Yes" : "No"}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow><TableCell colSpan={5} align="center">No enrollment history found.</TableCell></TableRow>
                            )}
                        </TableBody>
                    </Table>
                </Box>

                <Typography variant="subtitle2" sx={{ mb: 1 }}>Record a lifecycle action</Typography>
                <Stack spacing={2}>
                    <TextField select label="Action" value={action} onChange={(event) => setAction(event.target.value)} fullWidth>
                        <MenuItem value="WITHDRAWN">Withdraw student</MenuItem>
                        <MenuItem value="TRANSFERRED">Transfer out</MenuItem>
                        <MenuItem value="ARCHIVED">Archive record</MenuItem>
                    </TextField>
                    <TextField label="Effective date" type="date" value={effectiveDate} onChange={(event) => setEffectiveDate(event.target.value)} InputLabelProps={{ shrink: true }} fullWidth />
                    <TextField label="Reason" value={reason} onChange={(event) => setReason(event.target.value)} multiline minRows={3} fullWidth required />
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={loading}>Cancel</Button>
                <Button variant="contained" color="error" onClick={submit} disabled={loading}>
                    {loading ? "Saving..." : "Save action"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default StudentLifecycleDialog;
