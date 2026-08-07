import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
    Box,
    Typography,
    Paper,
    Grid,
    TextField,
    MenuItem,
    Button,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    Chip,
    Alert,
    CircularProgress,
    Divider,
} from "@mui/material";

import {
    getBoards,
    getGradesByBoard
} from "../../services/settings.service";

import {
    getAllSections,
    createSection,
    updateSectionStatus
} from "../../services/sections.service";

import AcademicYearManager from "../../components/academicYear/AcademicYearManager";

import SchoolProfileForm from "../../components/settings/SchoolProfileForm";
import ClassSectionManager from "../../components/settings/ClassSectionManager";
import SubjectManager from "../../components/settings/SubjectManager";
import DepartmentManager from "../../components/settings/DepartmentManager";
import TimetablePeriodManager from "../../components/settings/TimetablePeriodManager";
import StudentIdentifierSettings from "../../components/settings/StudentIdentifierSettings";
import AgeEligibilityManager from "../../components/settings/AgeEligibilityManager";

    
// ==========================================
// SETTINGS PAGE
// ==========================================

function Settings() {

    // ==========================================
    // STATE
    // ==========================================

    const [boards, setBoards] =
        useState([]);

    const [grades, setGrades] =
        useState([]);

    const [sections, setSections] =
        useState([]);

    const [selectedBoard, setSelectedBoard] =
        useState("");

    const [selectedGrade, setSelectedGrade] =
        useState("");

    const [newSectionName, setNewSectionName] =
        useState("");

    const [loading, setLoading] =
        useState(false);

    const [sectionLoading, setSectionLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    const [searchParams, setSearchParams] = useSearchParams();
    const settingsTab = Number(searchParams.get("area") || 0);
    const setSettingsTab = (value) => setSearchParams(value ? { area: String(value) } : {});


    // ==========================================
    // LOAD INITIAL DATA
    // ==========================================

useEffect(() => {

    loadBoards();

    loadSections();

}, []);


    // ==========================================
    // LOAD BOARDS
    // ==========================================

    const loadBoards = async () => {

        try {

            const response =
                await getBoards();

            setBoards(
                response.data || []
            );

        } catch (err) {

            console.error(
                "Load Boards Error:",
                err
            );

            setError(
                "Unable to load boards."
            );

        }

    };


    // ==========================================
    // LOAD GRADES
    // ==========================================

    

    // ==========================================
    // LOAD ALL SECTIONS
    // ==========================================

    const loadSections = async () => {

        try {

            setLoading(true);

            const response =
                await getAllSections();

            setSections(
                response.data || []
            );

        } catch (err) {

            console.error(
                "Load Sections Error:",
                err
            );

            setError(
                "Unable to load sections."
            );

        } finally {

            setLoading(false);

        }

    };


    // ==========================================
    // HANDLE BOARD CHANGE
    // ==========================================

 const handleBoardChange = async (e) => {

    const boardId =
        e.target.value;


    // Save selected board

    setSelectedBoard(
        boardId
    );


    // Reset selected grade

    setSelectedGrade("");


    // Clear previous grades

    setGrades([]);


    // No board selected

    if (!boardId) {

        return;

    }


    try {

        setLoading(true);

        setError("");


        const response =
            await getGradesByBoard(
                boardId
            );


        setGrades(
            response.data || []
        );


    } catch (err) {

        console.error(
            "Load Grades By Board Error:",
            err
        );


        setError(
            "Unable to load grades for the selected board."
        );


    } finally {

        setLoading(false);

    }

};


    // ==========================================
    // FILTER GRADES BY BOARD
    // ==========================================




    // ==========================================
    // FILTER SECTIONS
    // ==========================================

    const filteredSections =
        sections.filter(
            (section) => {

                const gradeMatch =
                    !selectedGrade ||
                    String(
                        section.grade_id
                    ) ===
                    String(
                        selectedGrade
                    );

                return gradeMatch;

            }
        );


    // ==========================================
    // ADD NEW SECTION
    // ==========================================

    const handleAddSection = async () => {

        setError("");

        setSuccess("");


        // ==========================================
        // VALIDATION
        // ==========================================

        if (!selectedGrade) {

            setError(
                "Please select a grade first."
            );

            return;

        }


        if (
            !newSectionName.trim()
        ) {

            setError(
                "Please enter a section name."
            );

            return;

        }


        try {

            setSectionLoading(true);


            await createSection(
                Number(selectedGrade),
                newSectionName.trim()
            );


            setSuccess(
                "Section created successfully."
            );


            setNewSectionName("");


            // Reload sections

            await loadSections();


        } catch (err) {

            console.error(
                "Create Section Error:",
                err
            );


            const message =
                err?.response?.data?.message ||
                "Unable to create section.";


            setError(
                message
            );

        } finally {

            setSectionLoading(false);

        }

    };


    // ==========================================
    // TOGGLE SECTION STATUS
    // ==========================================

    const handleToggleStatus = async (
        section
    ) => {

        setError("");

        setSuccess("");


        try {

            setSectionLoading(true);


            await updateSectionStatus(

                section.section_id,

                !section.is_active

            );


            setSuccess(

                section.is_active

                    ? "Section deactivated successfully."

                    : "Section activated successfully."

            );


            // Reload sections

            await loadSections();


        } catch (err) {

            console.error(
                "Update Section Status Error:",
                err
            );


            const message =
                err?.response?.data?.message ||
                "Unable to update section status.";


            setError(
                message
            );

        } finally {

            setSectionLoading(false);

        }

    };


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <Box
            sx={{
                p: 3
            }}
        >

            {/* ================================== */}
            {/* PAGE TITLE */}
            {/* ================================== */}

            <Typography
                variant="h4"
                fontWeight="bold"
                sx={{
                    mb: 1
                }}
            >
                Settings
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 2 }}>Choose an area to manage school configuration.</Typography>

            <TextField select fullWidth label="Setting Area" value={settingsTab} onChange={(event) => setSettingsTab(Number(event.target.value))} sx={{ mb: 3, maxWidth: 420 }}>
                <MenuItem value={0}>School Profile</MenuItem><MenuItem value={3}>Academic Years</MenuItem><MenuItem value={1}>Class Management</MenuItem><MenuItem value={2}>Section Management</MenuItem><MenuItem value={4}>Subject Management</MenuItem><MenuItem value={5}>Department Management</MenuItem><MenuItem value={6}>Timetable Periods</MenuItem><MenuItem value={7}>Student Identifiers</MenuItem><MenuItem value={8}>Age Eligibility Rules</MenuItem>
            </TextField>

            {settingsTab === 0 && <SchoolProfileForm />}

            {settingsTab === 1 && <ClassSectionManager type="class" />}
            {settingsTab === 2 && <ClassSectionManager type="section" />}
            {settingsTab === 3 && <AcademicYearManager />}
            {settingsTab === 4 && <SubjectManager />}
            {settingsTab === 5 && <DepartmentManager />}
            {settingsTab === 6 && <TimetablePeriodManager />}
            {settingsTab === 7 && <StudentIdentifierSettings />}
            {settingsTab === 8 && <AgeEligibilityManager />}


            <Typography
                variant="body1"
                color="text.secondary"
                sx={{
                    mb: 3
                }}
            >
                Manage academic configuration
                and school settings.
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
            {/* SECTION MANAGEMENT */}
            {/* ================================== */}

            {settingsTab === -1 && (<Paper
                elevation={2}
                sx={{
                    p: 3
                }}
            >

                <Typography
                    variant="h5"
                    fontWeight="bold"
                    sx={{
                        mb: 1
                    }}
                >
                    Section Management
                </Typography>


                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        mb: 3
                    }}
                >
                    Add, activate, or deactivate
                    sections for each grade.
                </Typography>


                <Divider
                    sx={{
                        mb: 3
                    }}
                />


                {/* ================================== */}
                {/* BOARD & GRADE SELECTION */}
                {/* ================================== */}

                <Grid
                    container
                    spacing={2}
                    sx={{
                        mb: 3
                    }}
                >

                    {/* Board */}

                    <Grid
                        item
                        xs={12}
                        md={6}
                    >

                        <TextField
                            select
                            fullWidth
                            label="Board"
                            value={
                                selectedBoard
                            }
                            onChange={
                                handleBoardChange
                            }
                        >

                            <MenuItem value="">
                                Select Board
                            </MenuItem>


                            {boards.map(
                                (board) => (

                                    <MenuItem
                                        key={
                                            board.board_id
                                        }
                                        value={
                                            board.board_id
                                        }
                                    >
                                        {
                                            board.board_name
                                        }
                                    </MenuItem>

                                )
                            )}

                        </TextField>

                    </Grid>


                    {/* Grade */}

                    <Grid
                        item
                        xs={12}
                        md={6}
                    >

                        <TextField
                            select
                            fullWidth
                            label="Grade"
                            value={
                                selectedGrade
                            }
                            onChange={(e) =>
                                setSelectedGrade(
                                    e.target.value
                                )
                            }
                            disabled={
                                !selectedBoard
                            }
                        >

                            <MenuItem value="">
                                Select Grade
                            </MenuItem>


                            {grades.map(
    (grade) => (

        <MenuItem
            key={
                grade.grade_id
            }
            value={
                grade.grade_id
            }
        >
            {
                grade.grade_name
            }
        </MenuItem>

    )
)}

                        </TextField>

                    </Grid>

                </Grid>


                {/* ================================== */}
                {/* ADD SECTION */}
                {/* ================================== */}

                <Grid
                    container
                    spacing={2}
                    sx={{
                        mb: 3
                    }}
                >

                    <Grid
                        item
                        xs={12}
                        md={8}
                    >

                        <TextField
                            fullWidth
                            label="New Section Name"
                            placeholder="Example: A"
                            value={
                                newSectionName
                            }
                            onChange={(e) =>
                                setNewSectionName(
                                    e.target.value
                                )
                            }
                            disabled={
                                !selectedGrade ||
                                sectionLoading
                            }
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        md={4}
                    >

                        <Button
                            fullWidth
                            variant="contained"
                            sx={{
                                height: "56px"
                            }}
                            onClick={
                                handleAddSection
                            }
                            disabled={
                                !selectedGrade ||
                                sectionLoading
                            }
                        >

                            {sectionLoading
                                ? (
                                    <CircularProgress
                                        size={24}
                                        color="inherit"
                                    />
                                )
                                : "Add Section"
                            }

                        </Button>

                    </Grid>

                </Grid>


                {/* ================================== */}
                {/* SECTION TABLE */}
                {/* ================================== */}

                <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                        mb: 2
                    }}
                >
                    Sections
                </Typography>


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

                    <Table>

                        <TableHead>

                            <TableRow>

                                <TableCell>
                                    Grade
                                </TableCell>

                                <TableCell>
                                    Section
                                </TableCell>

                                <TableCell>
                                    Status
                                </TableCell>

                                <TableCell
                                    align="right"
                                >
                                    Action
                                </TableCell>

                            </TableRow>

                        </TableHead>


                        <TableBody>

                            {filteredSections.length === 0 ? (

                                <TableRow>

                                    <TableCell
                                        colSpan={4}
                                        align="center"
                                    >

                                        No sections found.

                                    </TableCell>

                                </TableRow>

                            ) : (

                                filteredSections.map(
                                    (section) => (

                                        <TableRow
                                            key={
                                                section.section_id
                                            }
                                        >

                                            <TableCell>
                                                {
                                                    section.grade_name
                                                }
                                            </TableCell>


                                            <TableCell>
                                                {
                                                    section.section_name
                                                }
                                            </TableCell>


                                            <TableCell>

                                                <Chip
                                                    label={
                                                        section.is_active
                                                            ? "Active"
                                                            : "Inactive"
                                                    }
                                                    color={
                                                        section.is_active
                                                            ? "success"
                                                            : "default"
                                                    }
                                                    size="small"
                                                />

                                            </TableCell>


                                            <TableCell
                                                align="right"
                                            >

                                                <Button
                                                    size="small"
                                                    variant="outlined"
                                                    color={
                                                        section.is_active
                                                            ? "error"
                                                            : "success"
                                                    }
                                                    onClick={() =>
                                                        handleToggleStatus(
                                                            section
                                                        )
                                                    }
                                                    disabled={
                                                        sectionLoading
                                                    }
                                                >

                                                    {section.is_active
                                                        ? "Deactivate"
                                                        : "Activate"
                                                    }

                                                </Button>

                                            </TableCell>

                                        </TableRow>

                                    )
                                )

                            )}

                        </TableBody>

                    </Table>

                )}

            </Paper>)}

        </Box>

    );

}


export default Settings;
