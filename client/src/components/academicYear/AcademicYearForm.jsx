import { useEffect, useState } from "react";

import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    Grid,
    Alert,
    CircularProgress,
    Divider
} from "@mui/material";

import {
    addAcademicYear,
    editAcademicYear
} from "../../services/academicYear.service";


// ==========================================
// ACADEMIC YEAR FORM
// ==========================================

function AcademicYearForm({
    editingAcademicYear,
    onSaved,
    onCancel
}) {

    // ==========================================
    // STATE
    // ==========================================

    const [academicYear, setAcademicYear] =
        useState("");

    const [startDate, setStartDate] =
        useState("");

    const [endDate, setEndDate] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");


    // ==========================================
    // LOAD EDIT DATA
    // ==========================================

    useEffect(() => {

        if (editingAcademicYear) {

            setAcademicYear(
                editingAcademicYear.academic_year ||
                ""
            );

            setStartDate(
                editingAcademicYear.start_date ||
                ""
            );

            setEndDate(
                editingAcademicYear.end_date ||
                ""
            );

        } else {

            resetForm();

        }

    }, [
        editingAcademicYear
    ]);


    // ==========================================
    // RESET FORM
    // ==========================================

    const resetForm = () => {

        setAcademicYear("");

        setStartDate("");

        setEndDate("");

        setError("");

        setSuccess("");

    };


    // ==========================================
    // HANDLE SUBMIT
    // ==========================================

    const handleSubmit = async (
        e
    ) => {

        e.preventDefault();


        setError("");

        setSuccess("");


        // ==========================================
        // VALIDATION
        // ==========================================

        if (!academicYear.trim()) {

            setError(
                "Please enter an academic year."
            );

            return;

        }


        if (!startDate) {

            setError(
                "Please select a start date."
            );

            return;

        }


        if (!endDate) {

            setError(
                "Please select an end date."
            );

            return;

        }


        if (
            new Date(startDate) >=
            new Date(endDate)
        ) {

            setError(
                "End date must be after start date."
            );

            return;

        }


        // ==========================================
        // REQUEST BODY
        // ==========================================

        const academicYearData = {

            academic_year:
                academicYear.trim(),

            start_date:
                startDate,

            end_date:
                endDate

        };


        try {

            setLoading(true);


            // ==========================================
            // EDIT EXISTING ACADEMIC YEAR
            // ==========================================

            if (editingAcademicYear) {

                await editAcademicYear(

                    editingAcademicYear
                        .academic_year_id,

                    academicYearData

                );


                setSuccess(
                    "Academic year updated successfully."
                );

            }


            // ==========================================
            // CREATE NEW ACADEMIC YEAR
            // ==========================================

            else {

                await addAcademicYear(
                    academicYearData
                );


                setSuccess(
                    "Academic year created successfully."
                );

            }


            // ==========================================
            // NOTIFY PARENT
            // ==========================================

            if (onSaved) {

                await onSaved();

            }


            // ==========================================
            // RESET FORM AFTER SAVE
            // ==========================================

            if (!editingAcademicYear) {

                resetForm();

            }


        } catch (err) {

            console.error(
                "Save Academic Year Error:",
                err
            );


            setError(

                err?.response?.data?.message ||

                err?.message ||

                "Unable to save academic year."

            );

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <Paper
            elevation={2}
            sx={{
                p: 3
            }}
        >

            {/* ================================== */}
            {/* HEADER */}
            {/* ================================== */}

            <Typography
                variant="h5"
                fontWeight="bold"
                sx={{
                    mb: 1
                }}
            >

                {editingAcademicYear
                    ? "Edit Academic Year"
                    : "Add Academic Year"
                }

            </Typography>


            <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                    mb: 3
                }}
            >

                {editingAcademicYear

                    ? "Update the academic year details below."

                    : "Create a new academic year for the school."
                }

            </Typography>


            <Divider
                sx={{
                    mb: 3
                }}
            />


            {/* ================================== */}
            {/* ALERTS */}
            {/* ================================== */}

            {error && (

                <Alert
                    severity="error"
                    sx={{
                        mb: 2
                    }}
                    onClose={() =>
                        setError("")
                    }
                >

                    {error}

                </Alert>

            )}


            {success && (

                <Alert
                    severity="success"
                    sx={{
                        mb: 2
                    }}
                    onClose={() =>
                        setSuccess("")
                    }
                >

                    {success}

                </Alert>

            )}


            {/* ================================== */}
            {/* FORM */}
            {/* ================================== */}

            <Box
                component="form"
                onSubmit={
                    handleSubmit
                }
            >

                <Grid
                    container
                    spacing={2}
                >

                    {/* Academic Year */}

                    <Grid
                        item
                        xs={12}
                        md={4}
                    >

                        <TextField
                            fullWidth
                            label="Academic Year"
                            placeholder="Example: 2027-2028"
                            value={
                                academicYear
                            }
                            onChange={(e) =>
                                setAcademicYear(
                                    e.target.value
                                )
                            }
                            disabled={
                                loading
                            }
                        />

                    </Grid>


                    {/* Start Date */}

                    <Grid
                        item
                        xs={12}
                        md={4}
                    >

                        <TextField
    fullWidth
    type="date"
    label="Start Date"
    value={startDate}
    onChange={(e) =>
        setStartDate(e.target.value)
    }
    disabled={loading}
    slotProps={{
        inputLabel: {
            shrink: true
        }
    }}
    sx={{
        "& .MuiInputLabel-root": {
            transform:
                "translate(14px, -9px) scale(0.75)",
            backgroundColor: "background.paper",
            padding: "0 5px"
        }
    }}
/>

                    </Grid>


                    {/* End Date */}

                    <Grid
                        item
                        xs={12}
                        md={4}
                    >

                        <TextField
    fullWidth
    type="date"
    label="End Date"
    value={endDate}
    onChange={(e) =>
        setEndDate(e.target.value)
    }
    disabled={loading}
    slotProps={{
        inputLabel: {
            shrink: true
        }
    }}
    sx={{
        "& .MuiInputLabel-root": {
            transform:
                "translate(14px, -9px) scale(0.75)",
            backgroundColor: "background.paper",
            padding: "0 5px"
        }
    }}
/>

                    </Grid>


                    {/* BUTTONS */}

                    <Grid
                        item
                        xs={12}
                    >

                        <Box
                            sx={{
                                display: "flex",
                                justifyContent:
                                    "flex-end",
                                gap: 2,
                                mt: 1
                            }}
                        >

                            {editingAcademicYear && (

                                <Button
                                    variant="outlined"
                                    onClick={
                                        onCancel
                                    }
                                    disabled={
                                        loading
                                    }
                                >
                                    Cancel
                                </Button>

                            )}


                            <Button
                                type="submit"
                                variant="contained"
                                disabled={
                                    loading
                                }
                            >

                                {loading

                                    ? (
                                        <CircularProgress
                                            size={24}
                                            color="inherit"
                                        />
                                    )

                                    : editingAcademicYear

                                        ? "Update Academic Year"

                                        : "Add Academic Year"

                                }

                            </Button>

                        </Box>

                    </Grid>

                </Grid>

            </Box>

        </Paper>

    );

}


export default AcademicYearForm;