import { useEffect, useState } from "react";

import {
    Paper,
    Typography,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    Chip,
    Button,
    CircularProgress,
    Box,
    Alert
} from "@mui/material";

import {
    fetchAcademicYears,
    setActiveAcademicYear
} from "../../services/academicYear.service";


// ==========================================
// ACADEMIC YEAR TABLE
// ==========================================

function AcademicYearTable({
    onEdit,
    refreshKey
}) {

    // ==========================================
    // FORMAT DATE FOR DISPLAY
    // ==========================================

    const formatDate = (date) => {

        if (!date) {
            return "";
        }

        const [year, month, day] =
            date.split("-");

        return `${day}-${month}-${year}`;

    };

    // ==========================================
    // STATE
    // ==========================================

    const [academicYears, setAcademicYears] =
        useState([]);

    const [loading, setLoading] =
        useState(false);

    const [activatingId, setActivatingId] =
        useState(null);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");


    // ==========================================
    // LOAD ACADEMIC YEARS
    // ==========================================

    const loadAcademicYears = async () => {

        try {

            setLoading(true);

            setError("");

            const response =
                await fetchAcademicYears();

            setAcademicYears(
                response.data || []
            );

        } catch (err) {

            console.error(
                "Load Academic Years Error:",
                err
            );

            setError(
                err?.message ||
                "Unable to load academic years."
            );

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // INITIAL LOAD
    // ==========================================

    useEffect(() => {

        loadAcademicYears();

    }, [refreshKey]);


    // ==========================================
    // ACTIVATE ACADEMIC YEAR
    // ==========================================

    const handleActivate = async (
        academicYearId
    ) => {

        try {

            setActivatingId(
                academicYearId
            );

            setError("");

            setSuccess("");


            await setActiveAcademicYear(
                academicYearId
            );


            setSuccess(
                "Academic year activated successfully."
            );


            // Reload academic years

            await loadAcademicYears();


        } catch (err) {

            console.error(
                "Activate Academic Year Error:",
                err
            );

            setError(
                err?.message ||
                "Unable to activate academic year."
            );

        } finally {

            setActivatingId(null);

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
                Academic Year Management
            </Typography>


            <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                    mb: 3
                }}
            >
                Manage academic years and select
                the currently active academic year.
            </Typography>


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
            {/* LOADING */}
            {/* ================================== */}

            {loading ? (

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        p: 4
                    }}
                >

                    <CircularProgress />

                </Box>

            ) : (

                /* ================================== */
                /* TABLE */
                /* ================================== */

                <Table>

                    <TableHead>

                        <TableRow>

                            <TableCell>
                                Academic Year
                            </TableCell>

                            <TableCell>
                                Start Date
                            </TableCell>

                            <TableCell>
                                End Date
                            </TableCell>

                            <TableCell>
                                Status
                            </TableCell>

                            <TableCell
                                align="right"
                            >
                                Actions
                            </TableCell>

                        </TableRow>

                    </TableHead>


                    <TableBody>

                        {academicYears.length === 0 ? (

                            <TableRow>

                                <TableCell
                                    colSpan={5}
                                    align="center"
                                >

                                    No academic years found.

                                </TableCell>

                            </TableRow>

                        ) : (

                            academicYears.map(
                                (academicYear) => (

                                    <TableRow
                                        key={
                                            academicYear.academic_year_id
                                        }
                                    >

                                        {/* Academic Year */}

                                        <TableCell>

                                            <Typography
                                                fontWeight={
                                                    academicYear.is_active
                                                        ? "bold"
                                                        : "normal"
                                                }
                                            >
                                                {
                                                    academicYear.academic_year
                                                }
                                            </Typography>

                                        </TableCell>


                                        {/* Start Date */}

                                        <TableCell>

                                        {
                                            formatDate(
                                                 academicYear.start_date
                                             )
                                         }

                                        </TableCell>


                                        {/* End Date */}

                                        <TableCell>

                                            {
                                                formatDate(
                                                    academicYear.end_date
                                                )   
                                            }

                                        </TableCell>


                                        {/* Status */}

                                        <TableCell>

                                            <Chip
                                                label={
                                                    academicYear.is_active
                                                        ? "Active"
                                                        : "Inactive"
                                                }
                                                color={
                                                    academicYear.is_active
                                                        ? "success"
                                                        : "default"
                                                }
                                                size="small"
                                            />

                                        </TableCell>


                                        {/* Actions */}

                                        <TableCell
                                            align="right"
                                        >

                                            <Box
                                                sx={{
                                                    display: "flex",
                                                    justifyContent:
                                                        "flex-end",
                                                    gap: 1
                                                }}
                                            >

                                                {/* EDIT */}

                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    onClick={() =>
                                                        onEdit(
                                                            academicYear
                                                        )
                                                    }
                                                >
                                                    Edit
                                                </Button>


                                                {/* ACTIVATE */}

                                                {!academicYear.is_active && (

                                                    <Button
                                                        size="small"
                                                        variant="contained"
                                                        color="success"
                                                        onClick={() =>
                                                            handleActivate(
                                                                academicYear.academic_year_id
                                                            )
                                                        }
                                                        disabled={
                                                            activatingId ===
                                                            academicYear.academic_year_id
                                                        }
                                                    >

                                                        {activatingId ===
                                                        academicYear.academic_year_id

                                                            ? (
                                                                <CircularProgress
                                                                    size={20}
                                                                    color="inherit"
                                                                />
                                                            )

                                                            : "Activate"

                                                        }

                                                    </Button>

                                                )}

                                            </Box>

                                        </TableCell>

                                    </TableRow>

                                )
                            )

                        )}

                    </TableBody>

                </Table>

            )}

        </Paper>

    );

}


export default AcademicYearTable;