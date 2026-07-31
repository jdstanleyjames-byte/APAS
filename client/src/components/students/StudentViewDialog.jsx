import { useEffect, useState } from "react";

import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Grid,
    IconButton,
    Paper,
    Stack,
    TextField,
    Typography
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";

import {
    getStudentById,
    updateStudent
} from "../../services/student.service";


function StudentViewDialog({
    open,
    studentId,
    onClose,
    onStudentUpdated
}) {

    // =========================================================
    // STATE
    // =========================================================

    const [student, setStudent] = useState(null);

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");

    const [editMode, setEditMode] = useState(false);

    const [statusDialogOpen, setStatusDialogOpen] =
        useState(false);

    const [saving, setSaving] = useState(false);

    const [saveError, setSaveError] = useState("");

    const [editData, setEditData] = useState({});


    // =========================================================
    // FETCH STUDENT DETAILS
    // =========================================================

    useEffect(() => {

        if (!open || !studentId) {
            return;
        }

        const fetchStudent = async () => {

            try {

                setLoading(true);

                setError("");

                setSaveError("");

                setEditMode(false);

                setStudent(null);

                const response =
                    await getStudentById(studentId);

                if (response?.success) {

                    setStudent(response.data);

                    setEditData(response.data);

                } else {

                    setError(
                        response?.message ||
                        "Failed to fetch student details"
                    );

                }

            } catch (err) {

                console.error(
                    "Fetch Student Details Error:",
                    err
                );

                setError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to load student details"
                );

            } finally {

                setLoading(false);

            }

        };

        fetchStudent();

    }, [open, studentId]);


    // =========================================================
    // RESET WHEN CLOSED
    // =========================================================

    useEffect(() => {

        if (!open) {

            setStudent(null);

            setError("");

            setSaveError("");

            setEditMode(false);

            setStatusDialogOpen(false);

        }

    }, [open]);


    // =========================================================
    // HELPER
    // =========================================================

    const displayValue = (value) => {

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {

            return "—";

        }

        return value;

    };


    // =========================================================
    // STUDENT FULL NAME
    // =========================================================

    const getStudentName = () => {

        if (!student) {
            return "—";
        }

        return [
            student.first_name,
            student.middle_name,
            student.last_name
        ]
            .filter(Boolean)
            .join(" ") || "—";

    };


    // =========================================================
    // EDIT BUTTON
    // =========================================================

    const handleEditStudent = () => {

        if (!student) {
            return;
        }

        setSaveError("");

        setEditData({
            ...student
        });

        setEditMode(true);

    };


    // =========================================================
    // CANCEL EDIT
    // =========================================================

    const handleCancelEdit = () => {

        setSaveError("");

        setEditData({
            ...student
        });

        setEditMode(false);

    };


    // =========================================================
    // HANDLE EDIT FIELD
    // =========================================================

    const handleEditChange = (field, value) => {

        setEditData((previous) => ({

            ...previous,

            [field]: value

        }));

    };


    // =========================================================
    // SAVE STUDENT
    // =========================================================

    const handleSaveStudent = async () => {

        if (!studentId) {
            return;
        }

        try {

            setSaving(true);

            setSaveError("");

            const response =
                await updateStudent(
                    studentId,
                    editData
                );

            if (!response?.success) {

                setSaveError(
                    response?.message ||
                    "Failed to update student"
                );

                return;

            }


            // =================================================
            // REFRESH STUDENT DETAILS
            // =================================================

            const refreshedResponse =
                await getStudentById(
                    studentId
                );


            if (refreshedResponse?.success) {

                setStudent(
                    refreshedResponse.data
                );

                setEditData(
                    refreshedResponse.data
                );

                setEditMode(false);


                // Refresh student table

                if (onStudentUpdated) {

                    await onStudentUpdated();

                }

            } else {

                setSaveError(
                    "Student updated, but failed to refresh details."
                );

            }

        } catch (err) {

            console.error(
                "Update Student Error:",
                err
            );

            setSaveError(
                err.response?.data?.message ||
                err.message ||
                "Unable to update student"
            );

        } finally {

            setSaving(false);

        }

    };


    // =========================================================
    // STATUS CHANGE BUTTON
    // =========================================================

    const handleStatusChangeClick = () => {

        setSaveError("");

        setStatusDialogOpen(true);

    };


    // =========================================================
    // CONFIRM STATUS CHANGE
    // =========================================================

    const handleConfirmStatusChange = async () => {

        if (!student || !studentId) {
            return;
        }

        try {

            setSaving(true);

            setSaveError("");


            const newStatus =
                student.student_status === "ACTIVE"
                    ? "INACTIVE"
                    : "ACTIVE";


            const response =
                await updateStudent(
                    studentId,
                    {
                        ...student,
                        student_status: newStatus
                    }
                );


            if (!response?.success) {

                setSaveError(
                    response?.message ||
                    "Failed to update student status"
                );

                return;

            }


            setStatusDialogOpen(false);


            // =================================================
            // REFRESH STUDENT
            // =================================================

            const refreshedResponse =
                await getStudentById(
                    studentId
                );


            if (refreshedResponse?.success) {

                setStudent(
                    refreshedResponse.data
                );

                setEditData(
                    refreshedResponse.data
                );


                if (onStudentUpdated) {

                    await onStudentUpdated();

                }

            } else {

                setSaveError(
                    "Status updated, but failed to refresh student details."
                );

            }

        } catch (err) {

            console.error(
                "Update Student Status Error:",
                err
            );

            setSaveError(
                err.response?.data?.message ||
                err.message ||
                "Unable to update student status"
            );

        } finally {

            setSaving(false);

        }

    };


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <>

            {/* ================================================= */}
            {/* STUDENT VIEW DIALOG */}
            {/* ================================================= */}

            <Dialog
                open={open}
                onClose={saving ? undefined : onClose}
                fullWidth
                maxWidth="md"
            >

                {/* ================================================= */}
                {/* HEADER */}
                {/* ================================================= */}

                <DialogTitle
                    sx={{
                        px: 3,
                        py: 2,
                        borderBottom:
                            "1px solid #e2e8f0"
                    }}
                >

                    <Stack
                        direction={{
                            xs: "column",
                            sm: "row"
                        }}
                        justifyContent="space-between"
                        alignItems={{
                            xs: "flex-start",
                            sm: "center"
                        }}
                        spacing={2}
                    >

                        <Box>

                            <Typography
                                variant="h6"
                                fontWeight={700}
                            >
                                Student Profile
                            </Typography>

                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                Complete student admission and enrollment details
                            </Typography>

                        </Box>


                        <IconButton
                            onClick={onClose}
                            disabled={saving}
                        >

                            <CloseIcon />

                        </IconButton>

                    </Stack>

                </DialogTitle>


                {/* ================================================= */}
                {/* CONTENT */}
                {/* ================================================= */}

                <DialogContent
                    sx={{
                        p: {
                            xs: 2,
                            md: 3
                        },
                        backgroundColor:
                            "#f8fafc"
                    }}
                >

                    {/* ================================================= */}
                    {/* LOADING */}
                    {/* ================================================= */}

                    {loading && (

                        <Box
                            sx={{
                                py: 8,
                                display: "flex",
                                justifyContent:
                                    "center"
                            }}
                        >

                            <CircularProgress />

                        </Box>

                    )}


                    {/* ================================================= */}
                    {/* ERROR */}
                    {/* ================================================= */}

                    {!loading && error && (

                        <Alert severity="error">

                            {error}

                        </Alert>

                    )}


                    {/* ================================================= */}
                    {/* STUDENT */}
                    {/* ================================================= */}

                    {!loading &&
                        !error &&
                        student && (

                            <Stack spacing={2}>

                                {/* ================================================= */}
                                {/* PROFILE HEADER */}
                                {/* ================================================= */}

                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 3,
                                        borderRadius: 2,
                                        border:
                                            "1px solid #e2e8f0"
                                    }}
                                >

                                    <Stack
                                        direction={{
                                            xs: "column",
                                            sm: "row"
                                        }}
                                        spacing={2}
                                        justifyContent="space-between"
                                        alignItems={{
                                            xs: "flex-start",
                                            sm: "center"
                                        }}
                                    >

                                        <Box>

                                            <Typography
                                                variant="h5"
                                                fontWeight={700}
                                            >
                                                {getStudentName()}
                                            </Typography>

                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                sx={{
                                                    mt: 0.5
                                                }}
                                            >

                                                Admission No:{" "}

                                                <strong>
                                                    {
                                                        displayValue(
                                                            student.admission_number
                                                        )
                                                    }
                                                </strong>

                                            </Typography>

                                        </Box>


                                        <Stack
                                            direction={{
                                                xs: "column",
                                                sm: "row"
                                            }}
                                            spacing={1}
                                            alignItems={{
                                                xs: "flex-start",
                                                sm: "center"
                                            }}
                                        >

                                            <Chip
                                                label={
                                                    displayValue(
                                                        student.student_status
                                                    )
                                                }
                                                color={
                                                    student.student_status ===
                                                    "ACTIVE"
                                                        ? "success"
                                                        : "default"
                                                }
                                            />


                                            {!editMode && (

                                                <>

                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        onClick={
                                                            handleStatusChangeClick
                                                        }
                                                        disabled={
                                                            saving
                                                        }
                                                        sx={{
                                                            textTransform:
                                                                "none"
                                                        }}
                                                    >

                                                        {
                                                            student.student_status ===
                                                            "ACTIVE"
                                                                ? "Deactivate Student"
                                                                : "Activate Student"
                                                        }

                                                    </Button>


                                                    <Button
                                                        variant="contained"
                                                        size="small"
                                                        startIcon={
                                                            <EditIcon />
                                                        }
                                                        onClick={
                                                            handleEditStudent
                                                        }
                                                        disabled={
                                                            saving
                                                        }
                                                        sx={{
                                                            textTransform:
                                                                "none"
                                                        }}
                                                    >

                                                        Edit

                                                    </Button>

                                                </>

                                            )}

                                        </Stack>

                                    </Stack>

                                </Paper>


                                {/* ================================================= */}
                                {/* SAVE ERROR */}
                                {/* ================================================= */}

                                {saveError && (

                                    <Alert severity="error">

                                        {saveError}

                                    </Alert>

                                )}


                                {/* ================================================= */}
                                {/* EDIT MODE */}
                                {/* ================================================= */}

                                {editMode && (

                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 3,
                                            borderRadius: 2,
                                            border:
                                                "1px solid #e2e8f0"
                                        }}
                                    >

                                        <Typography
                                            variant="h6"
                                            fontWeight={700}
                                            color="primary.main"
                                            sx={{
                                                mb: 2
                                            }}
                                        >

                                            Edit Student

                                        </Typography>


                                        <Divider
                                            sx={{
                                                mb: 3
                                            }}
                                        />


                                        <Grid
                                            container
                                            spacing={2}
                                        >

                                            <Grid
                                                item
                                                xs={12}
                                                sm={4}
                                            >

                                                <TextField
                                                    fullWidth
                                                    label="First Name"
                                                    value={
                                                        editData.first_name ||
                                                        ""
                                                    }
                                                    onChange={(event) =>
                                                        handleEditChange(
                                                            "first_name",
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                            </Grid>


                                            <Grid
                                                item
                                                xs={12}
                                                sm={4}
                                            >

                                                <TextField
                                                    fullWidth
                                                    label="Middle Name"
                                                    value={
                                                        editData.middle_name ||
                                                        ""
                                                    }
                                                    onChange={(event) =>
                                                        handleEditChange(
                                                            "middle_name",
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                            </Grid>


                                            <Grid
                                                item
                                                xs={12}
                                                sm={4}
                                            >

                                                <TextField
                                                    fullWidth
                                                    label="Last Name"
                                                    value={
                                                        editData.last_name ||
                                                        ""
                                                    }
                                                    onChange={(event) =>
                                                        handleEditChange(
                                                            "last_name",
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                            </Grid>


                                            <Grid
                                                item
                                                xs={12}
                                                sm={6}
                                            >

                                                <TextField
                                                    fullWidth
                                                    label="Father Name"
                                                    value={
                                                        editData.father_name ||
                                                        ""
                                                    }
                                                    onChange={(event) =>
                                                        handleEditChange(
                                                            "father_name",
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                            </Grid>


                                            <Grid
                                                item
                                                xs={12}
                                                sm={6}
                                            >

                                                <TextField
                                                    fullWidth
                                                    label="Father Mobile"
                                                    value={
                                                        editData.father_mobile ||
                                                        ""
                                                    }
                                                    onChange={(event) =>
                                                        handleEditChange(
                                                            "father_mobile",
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                            </Grid>


                                            <Grid
                                                item
                                                xs={12}
                                                sm={6}
                                            >

                                                <TextField
                                                    fullWidth
                                                    label="Mother Name"
                                                    value={
                                                        editData.mother_name ||
                                                        ""
                                                    }
                                                    onChange={(event) =>
                                                        handleEditChange(
                                                            "mother_name",
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                            </Grid>


                                            <Grid
                                                item
                                                xs={12}
                                                sm={6}
                                            >

                                                <TextField
                                                    fullWidth
                                                    label="Mother Mobile"
                                                    value={
                                                        editData.mother_mobile ||
                                                        ""
                                                    }
                                                    onChange={(event) =>
                                                        handleEditChange(
                                                            "mother_mobile",
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                            </Grid>


                                            <Grid
                                                item
                                                xs={12}
                                            >

                                                <TextField
                                                    fullWidth
                                                    multiline
                                                    minRows={2}
                                                    label="Address"
                                                    value={
                                                        editData.address ||
                                                        editData.residential_address ||
                                                        ""
                                                    }
                                                    onChange={(event) =>
                                                        handleEditChange(
                                                            "address",
                                                            event.target.value
                                                        )
                                                    }
                                                />

                                            </Grid>

                                        </Grid>


                                        <Stack
                                            direction="row"
                                            justifyContent="flex-end"
                                            spacing={1}
                                            sx={{
                                                mt: 3
                                            }}
                                        >

                                            <Button
                                                variant="outlined"
                                                onClick={
                                                    handleCancelEdit
                                                }
                                                disabled={
                                                    saving
                                                }
                                            >

                                                Cancel

                                            </Button>


                                            <Button
                                                variant="contained"
                                                onClick={
                                                    handleSaveStudent
                                                }
                                                disabled={
                                                    saving
                                                }
                                            >

                                                {saving
                                                    ? "Saving..."
                                                    : "Save Changes"
                                                }

                                            </Button>

                                        </Stack>

                                    </Paper>

                                )}


                                {/* ================================================= */}
                                {/* ACADEMIC DETAILS */}
                                {/* ================================================= */}

                                <DetailsSection title="Academic Details">

                                    <Grid
                                        container
                                        spacing={2}
                                    >

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Academic Year"
                                                value={
                                                    student.academic_year
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Board"
                                                value={
                                                    student.board_name
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Grade"
                                                value={
                                                    student.grade_name
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Section"
                                                value={
                                                    student.section_name
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Roll Number"
                                                value={
                                                    student.roll_number
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Status"
                                                value={
                                                    student.student_status
                                                }
                                            />
                                        </Grid>

                                    </Grid>

                                </DetailsSection>


                                {/* ================================================= */}
                                {/* STUDENT DETAILS */}
                                {/* ================================================= */}

                                <DetailsSection title="Student Details">

                                    <Grid
                                        container
                                        spacing={2}
                                    >

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="First Name"
                                                value={
                                                    student.first_name
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Middle Name"
                                                value={
                                                    student.middle_name
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Last Name"
                                                value={
                                                    student.last_name
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Date of Birth"
                                                value={
                                                    student.date_of_birth
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Gender"
                                                value={
                                                    student.gender
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6} md={4}>
                                            <InfoItem
                                                label="Blood Group"
                                                value={
                                                    student.blood_group
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <InfoItem
                                                label="UDISE Number"
                                                value={
                                                    student.udise_number
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <InfoItem
                                                label="EMIS Number"
                                                value={
                                                    student.emis_number
                                                }
                                            />
                                        </Grid>

                                    </Grid>

                                </DetailsSection>


                                {/* ================================================= */}
                                {/* PARENT DETAILS */}
                                {/* ================================================= */}

                                <DetailsSection title="Parent / Guardian Details">

                                    <Grid
                                        container
                                        spacing={2}
                                    >

                                        <Grid item xs={12} sm={6}>
                                            <InfoItem
                                                label="Father / Guardian"
                                                value={
                                                    student.father_name
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <InfoItem
                                                label="Father Occupation"
                                                value={
                                                    student.father_occupation
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <InfoItem
                                                label="Father Mobile"
                                                value={
                                                    student.father_mobile ||
                                                    student.parent_phone
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <InfoItem
                                                label="Father Email"
                                                value={
                                                    student.father_email ||
                                                    student.parent_email
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <InfoItem
                                                label="Mother"
                                                value={
                                                    student.mother_name
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <InfoItem
                                                label="Mother Occupation"
                                                value={
                                                    student.mother_occupation
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <InfoItem
                                                label="Mother Mobile"
                                                value={
                                                    student.mother_mobile
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <InfoItem
                                                label="Mother Email"
                                                value={
                                                    student.mother_email
                                                }
                                            />
                                        </Grid>

                                    </Grid>

                                </DetailsSection>


                                {/* ================================================= */}
                                {/* ADDRESS */}
                                {/* ================================================= */}

                                <DetailsSection title="Address Details">

                                    <Grid
                                        container
                                        spacing={2}
                                    >

                                        <Grid item xs={12}>
                                            <InfoItem
                                                label="Residential Address"
                                                value={
                                                    student.residential_address ||
                                                    student.address
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={4}>
                                            <InfoItem
                                                label="City / Town"
                                                value={
                                                    student.city
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={4}>
                                            <InfoItem
                                                label="District"
                                                value={
                                                    student.district
                                                }
                                            />
                                        </Grid>

                                        <Grid item xs={12} sm={4}>
                                            <InfoItem
                                                label="Pincode"
                                                value={
                                                    student.pincode
                                                }
                                            />
                                        </Grid>

                                    </Grid>

                                </DetailsSection>

                            </Stack>

                        )}

                </DialogContent>

            </Dialog>


            {/* ================================================= */}
            {/* STATUS CONFIRMATION DIALOG */}
            {/* ================================================= */}

            <Dialog
                open={statusDialogOpen}
                onClose={() => {

                    if (!saving) {

                        setStatusDialogOpen(false);

                    }

                }}
                maxWidth="xs"
                fullWidth
            >

                <DialogTitle>
                    Confirm Status Change
                </DialogTitle>


                <DialogContent>

                    <Typography sx={{ mt: 1 }}>

                        Are you sure you want to{" "}

                        <strong>
                            {
                                student?.student_status ===
                                "ACTIVE"
                                    ? "deactivate"
                                    : "activate"
                            }
                        </strong>

                        {" "}this student?

                    </Typography>


                    {student && (

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                mt: 1
                            }}
                        >

                            Student: {getStudentName()}

                        </Typography>

                    )}

                </DialogContent>


                <DialogActions
                    sx={{
                        px: 3,
                        pb: 2
                    }}
                >

                    <Button
                        onClick={() =>
                            setStatusDialogOpen(false)
                        }
                        disabled={saving}
                    >

                        Cancel

                    </Button>


                    <Button
                        variant="contained"
                        onClick={
                            handleConfirmStatusChange
                        }
                        disabled={saving}
                    >

                        {saving
                            ? "Updating..."
                            : "Confirm"
                        }

                    </Button>

                </DialogActions>

            </Dialog>

        </>

    );

}


// =========================================================
// DETAILS SECTION
// =========================================================

function DetailsSection({
    title,
    children
}) {

    return (

        <Paper
            elevation={0}
            sx={{
                p: 3,
                borderRadius: 2,
                border:
                    "1px solid #e2e8f0"
            }}
        >

            <Typography
                variant="h6"
                fontWeight={700}
                color="primary.main"
                sx={{
                    mb: 2
                }}
            >

                {title}

            </Typography>


            <Divider
                sx={{
                    mb: 2
                }}
            />


            {children}

        </Paper>

    );

}


// =========================================================
// INFO ITEM
// =========================================================

function InfoItem({
    label,
    value
}) {

    return (

        <Box>

            <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
            >

                {label}

            </Typography>


            <Typography
                variant="body1"
                fontWeight={500}
                sx={{
                    mt: 0.3,
                    wordBreak:
                        "break-word"
                }}
            >

                {value ||
                    "—"
                }

            </Typography>

        </Box>

    );

}


export default StudentViewDialog;