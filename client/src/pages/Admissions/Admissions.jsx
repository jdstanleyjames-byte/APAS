import { useEffect, useMemo, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    InputAdornment,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TextField,
    Typography,
} from "@mui/material";
import axios from "axios";
import AdmissionDialog from "../../components/admissions/AdmissionDialog";

const API_URL = "http://localhost:3000/api/students";

function Admissions() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [query, setQuery] = useState("");
    const [openAdmission, setOpenAdmission] = useState(false);

    const loadAdmissions = async () => {
        try {
            setLoading(true);
            setError("");
            const response = await axios.get(API_URL);
            setStudents(response.data?.data || []);
        } catch (requestError) {
            console.error("Load admissions error:", requestError);
            setError("Unable to load admissions. Check that the APAS server is running.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAdmissions();
    }, []);

    const filteredAdmissions = useMemo(() => {
        const term = query.trim().toLowerCase();
        if (!term) return students;

        return students.filter((student) => [
            student.admission_number,
            student.student_name,
            student.academic_year,
            student.grade_name,
            student.section_name,
            student.student_status,
        ].some((value) => String(value || "").toLowerCase().includes(term)));
    }, [query, students]);

    return (
        <Box>
            <Box
                sx={{
                    alignItems: { xs: "flex-start", sm: "center" },
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    justifyContent: "space-between",
                    gap: 2,
                    mb: 3,
                }}
            >
                <Box>
                    <Typography variant="h4" fontWeight="bold">Admissions</Typography>
                    <Typography color="text.secondary">Create and track student admission records.</Typography>
                </Box>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenAdmission(true)}>
                    New Admission
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" size="small" onClick={loadAdmissions}>Retry</Button>}>{error}</Alert>}

            <Paper sx={{ p: 2 }}>
                <TextField
                    fullWidth
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search admissions by number, student, academic year, class or section"
                    inputProps={{ "aria-label": "Search admissions" }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon color="action" /></InputAdornment> }}
                    sx={{ mb: 2 }}
                />

                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}><CircularProgress /></Box>
                ) : (
                    <Box sx={{ overflowX: "auto" }}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Admission No.</TableCell>
                                    <TableCell>Student</TableCell>
                                    <TableCell>Academic Year</TableCell>
                                    <TableCell>Class</TableCell>
                                    <TableCell>Section</TableCell>
                                    <TableCell>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredAdmissions.length ? filteredAdmissions.map((student) => (
                                    <TableRow key={student.student_id} hover>
                                        <TableCell>{student.admission_number}</TableCell>
                                        <TableCell>{student.student_name}</TableCell>
                                        <TableCell>{student.academic_year}</TableCell>
                                        <TableCell>{student.grade_name}</TableCell>
                                        <TableCell>{student.section_name}</TableCell>
                                        <TableCell>{student.student_status}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                                            {query ? "No admissions match your search." : "No admissions yet. Start by creating the first admission."}
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </Box>
                )}
            </Paper>

            <AdmissionDialog
                open={openAdmission}
                onClose={() => setOpenAdmission(false)}
                onSuccess={async () => {
                    setOpenAdmission(false);
                    await loadAdmissions();
                }}
            />
        </Box>
    );
}

export default Admissions;
