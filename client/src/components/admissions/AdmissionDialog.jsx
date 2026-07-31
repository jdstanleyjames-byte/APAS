import { useEffect, useState } from "react";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Grid,
    TextField,
    MenuItem,
    Box,
    Typography,
    Divider,
    Alert,
    CircularProgress
} from "@mui/material";

import {
    getAcademicYears,
    getBoards,
    getGradesByBoard
} from "../../services/settings.service";

import {
    getNextAdmissionNumber,
    createStudent
} from "../../services/student.service";

import {
    getSectionsByGrade
} from "../../services/sections.service";

import AdmissionStepper from "./AdmissionStepper";


function AdmissionDialog({
    open,
    onClose,
    onSuccess
}) {

    // =========================================================
    // STATE
    // =========================================================

    const [admissionNumber, setAdmissionNumber] =
        useState("Loading...");

    const [academicYears, setAcademicYears] =
        useState([]);

    const [boards, setBoards] =
        useState([]);

    const [grades, setGrades] =
        useState([]);

    const [sections, setSections] =
        useState([]);

    const [activeStep, setActiveStep] =
        useState(0);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");


    // =========================================================
    // FORM DATA
    // =========================================================

    const [formData, setFormData] = useState({

        // Academic Details

        academicYearId: "",
        boardId: "",
        gradeId: "",
        sectionId: "",


        // Student Details

        firstName: "",
        middleName: "",
        lastName: "",
        dateOfBirth: "",
        gender: "",
        bloodGroup: "",
        udiseNumber: "",
        emisNumber: "",


        // Father Details

        fatherName: "",
        fatherMobile: "",
        fatherOccupation: "",
        fatherEmail: "",


        // Mother Details

        motherName: "",
        motherMobile: "",
        motherOccupation: "",
        motherEmail: "",


        // Address Details

        address: "",
        city: "",
        district: "",
        pincode: ""

    });


    // =========================================================
    // RESET FORM
    // =========================================================

    const resetForm = () => {

        setFormData({

            academicYearId: "",
            boardId: "",
            gradeId: "",
            sectionId: "",

            firstName: "",
            middleName: "",
            lastName: "",
            dateOfBirth: "",
            gender: "",
            bloodGroup: "",
            udiseNumber: "",
            emisNumber: "",

            fatherName: "",
            fatherMobile: "",
            fatherOccupation: "",
            fatherEmail: "",

            motherName: "",
            motherMobile: "",
            motherOccupation: "",
            motherEmail: "",

            address: "",
            city: "",
            district: "",
            pincode: ""

        });

        setGrades([]);
        setSections([]);

        setActiveStep(0);

        setError("");
        setSuccess("");

    };


    // =========================================================
    // LOAD DATA WHEN DIALOG OPENS
    // =========================================================

useEffect(() => {

    if (!open) {
        return;
    }

    resetForm();

    loadAdmissionNumber();
    loadAcademicYears();
    loadBoards();

}, [open]);


    // =========================================================
    // HANDLE FORM CHANGE
    // =========================================================

    const handleChange = (
        field,
        value
    ) => {

        setFormData((prev) => ({

            ...prev,

            [field]: value

        }));

    };


    // =========================================================
    // LOAD NEXT ADMISSION NUMBER
    // =========================================================

    const loadAdmissionNumber = async () => {

        try {

            const response =
                await getNextAdmissionNumber();

            setAdmissionNumber(
                response?.data?.admission_number ||
                "Not Available"
            );

        } catch (err) {

            console.error(
                "Admission Number Error:",
                err
            );

            setAdmissionNumber(
                "Not Available"
            );

            setError(
                "Unable to generate admission number."
            );

        }

    };


    // =========================================================
    // LOAD ACADEMIC YEARS
    // =========================================================

    const loadAcademicYears = async () => {

        try {

            const response =
                await getAcademicYears();

            setAcademicYears(
                response?.data || []
            );

        } catch (err) {

            console.error(
                "Academic Year Loading Error:",
                err
            );

            setAcademicYears([]);

            setError(
                "Unable to load academic years."
            );

        }

    };


    // =========================================================
    // LOAD BOARDS
    // =========================================================

    const loadBoards = async () => {

        try {

            const response =
                await getBoards();

            console.log(
                "Boards API Response:",
                response
            );

            setBoards(
                response?.data || []
            );

        } catch (err) {

            console.error(
                "Board Loading Error:",
                err
            );

            setBoards([]);

            setError(
                "Unable to load boards."
            );

        }

    };


    // =========================================================
    // HANDLE BOARD CHANGE
    // =========================================================

    const handleBoardChange = async (e) => {

        const boardId =
            Number(e.target.value);


        // Update Board

        handleChange(
            "boardId",
            boardId
        );


        // Reset Grade

        handleChange(
            "gradeId",
            ""
        );


        // Reset Section

        handleChange(
            "sectionId",
            ""
        );


        // Clear old data

        setGrades([]);
        setSections([]);


        // Stop if no board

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


            console.log(
                "Grades API Response:",
                response
            );


            setGrades(
                response?.data || []
            );

        } catch (err) {

            console.error(
                "Grade Loading Error:",
                err
            );

            setGrades([]);

            setError(
                "Unable to load grades for the selected board."
            );

        } finally {

            setLoading(false);

        }

    };


    // =========================================================
    // HANDLE GRADE CHANGE
    // =========================================================

    const handleGradeChange = async (e) => {

        const gradeId =
            Number(e.target.value);


        // Update Grade

        handleChange(
            "gradeId",
            gradeId
        );


        // Reset Section

        handleChange(
            "sectionId",
            ""
        );


        // Clear old sections

        setSections([]);


        // Stop if no grade

        if (!gradeId) {

            return;

        }


        try {

            setLoading(true);

            setError("");


            const response =
                await getSectionsByGrade(
                    gradeId
                );


            console.log(
                "Sections API Response:",
                response
            );


            setSections(
                response?.data || []
            );

        } catch (err) {

            console.error(
                "Section Loading Error:",
                err
            );

            setSections([]);

            setError(
                "Unable to load sections for the selected grade."
            );

        } finally {

            setLoading(false);

        }

    };


    // =========================================================
    // VALIDATE CURRENT STEP
    // =========================================================

    const validateStep = () => {

        setError("");


        // -----------------------------------------------------
        // STEP 1 - ACADEMIC
        // -----------------------------------------------------

        if (activeStep === 0) {

            if (!formData.academicYearId) {

                setError(
                    "Please select an Academic Year."
                );

                return false;

            }


            if (!formData.boardId) {

                setError(
                    "Please select a Board."
                );

                return false;

            }


            if (!formData.gradeId) {

                setError(
                    "Please select a Grade."
                );

                return false;

            }


            if (!formData.sectionId) {

                setError(
                    "Please select a Section."
                );

                return false;

            }

        }


        // -----------------------------------------------------
        // STEP 2 - STUDENT
        // -----------------------------------------------------

        if (activeStep === 1) {

            if (
                !formData.firstName.trim()
            ) {

                setError(
                    "Please enter the student's first name."
                );

                return false;

            }


            if (
                !formData.lastName.trim()
            ) {

                setError(
                    "Please enter the student's last name."
                );

                return false;

            }


            if (
                !formData.dateOfBirth
            ) {

                setError(
                    "Please select the student's date of birth."
                );

                return false;

            }


            if (
                !formData.gender
            ) {

                setError(
                    "Please select the student's gender."
                );

                return false;

            }

        }


        // -----------------------------------------------------
        // STEP 3 - PARENT
        // -----------------------------------------------------

        if (activeStep === 2) {

            if (
                !formData.fatherName.trim() &&
                !formData.motherName.trim()
            ) {

                setError(
                    "Please enter at least one parent or guardian name."
                );

                return false;

            }

        }


        return true;

    };


    // =========================================================
    // NEXT
    // =========================================================

    const handleNext = () => {

        if (!validateStep()) {

            return;

        }


        setActiveStep(
            (prevStep) =>
                Math.min(
                    prevStep + 1,
                    3
                )
        );

    };


    // =========================================================
    // BACK
    // =========================================================

    const handleBack = () => {

        setError("");

        setActiveStep(
            (prevStep) =>
                Math.max(
                    prevStep - 1,
                    0
                )
        );

    };


    // =========================================================
    // GET ACADEMIC YEAR NAME
    // =========================================================

    const getAcademicYearName = () => {

        const year =
            academicYears.find(
                (item) =>
                    String(
                        item.academic_year_id
                    ) ===
                    String(
                        formData.academicYearId
                    )
            );

        return year
            ? year.academic_year
            : "-";

    };


    // =========================================================
    // GET BOARD NAME
    // =========================================================

    const getBoardName = () => {

        const board =
            boards.find(
                (item) =>
                    String(
                        item.board_id
                    ) ===
                    String(
                        formData.boardId
                    )
            );

        return board
            ? board.board_name
            : "-";

    };


    // =========================================================
    // GET GRADE NAME
    // =========================================================

    const getGradeName = () => {

        const grade =
            grades.find(
                (item) =>
                    String(
                        item.grade_id
                    ) ===
                    String(
                        formData.gradeId
                    )
            );

        return grade
            ? grade.grade_name
            : "-";

    };


    // =========================================================
    // GET SECTION NAME
    // =========================================================

    const getSectionName = () => {

        const section =
            sections.find(
                (item) =>
                    String(
                        item.section_id
                    ) ===
                    String(
                        formData.sectionId
                    )
            );

        return section
            ? section.section_name
            : "-";

    };


    // =========================================================
    // SUBMIT ADMISSION
    // =========================================================

    const handleSubmit = async () => {

        setError("");
        setSuccess("");


        // Final validation

        if (!validateStep()) {

            return;

        }


        try {

            setLoading(true);


            // -------------------------------------------------
            // PREPARE STUDENT DATA
            // -------------------------------------------------

            const studentData = {

                // Student

                admission_number:
                    admissionNumber,

                first_name:
                    formData.firstName.trim(),

                middle_name:
                    formData.middleName.trim() ||
                    null,

                last_name:
                    formData.lastName.trim() ||
                    null,

                date_of_birth:
                    formData.dateOfBirth,

                gender:
                    formData.gender,

                blood_group:
                    formData.bloodGroup ||
                    null,

                udise_number:
                    formData.udiseNumber.trim() ||
                    null,

                emis_number:
                    formData.emisNumber.trim() ||
                    null,

                photo_url:
                    null,


                // Father

                father_name:
                    formData.fatherName.trim() ||
                    null,

                father_occupation:
                    formData.fatherOccupation.trim() ||
                    null,

                father_mobile:
                    formData.fatherMobile.trim() ||
                    null,

                father_email:
                    formData.fatherEmail.trim() ||
                    null,


                // Mother

                mother_name:
                    formData.motherName.trim() ||
                    null,

                mother_occupation:
                    formData.motherOccupation.trim() ||
                    null,

                mother_mobile:
                    formData.motherMobile.trim() ||
                    null,

                mother_email:
                    formData.motherEmail.trim() ||
                    null,


                // Address

                address:
                    formData.address.trim() ||
                    null,

                residential_address:
                    formData.address.trim() ||
                    null,

                city:
                    formData.city.trim() ||
                    null,

                district:
                    formData.district.trim() ||
                    null,

                pincode:
                    formData.pincode.trim() ||
                    null,


                // Enrollment

                academic_year_id:
                    Number(
                        formData.academicYearId
                    ),

                board_id:
                    Number(
                        formData.boardId
                    ),

                grade_id:
                    Number(
                        formData.gradeId
                    ),

                section_id:
                    Number(
                        formData.sectionId
                    ),

                roll_number:
                    null

            };


            console.log(
                "Submitting Student:",
                studentData
            );


            // -------------------------------------------------
            // CREATE STUDENT
            // -------------------------------------------------

            const response =
                await createStudent(
                    studentData
                );


            console.log(
                "Create Student Response:",
                response
            );


            // -------------------------------------------------
            // SUCCESS
            // -------------------------------------------------

           setSuccess(
            "Student admitted successfully. Admission Number: " +
              admissionNumber
        );


setTimeout(async () => {

    resetForm();

    if (onSuccess) {

        await onSuccess();

    } else {

        onClose();

    }

}, 1500);


        } catch (err) {

            console.error(
                "Create Student Error:",
                err
            );


            const errorMessage =
                err?.response?.data?.message ||
                err?.response?.data?.errors?.join(", ") ||
                "Unable to admit student. Please try again.";


            setError(
                errorMessage
            );

        } finally {

            setLoading(false);

        }

    };


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <Dialog
            open={open}
            onClose={
                loading
                    ? undefined
                    : onClose
            }
            fullWidth
            maxWidth="md"
            scroll="paper"
            PaperProps={{
                sx: {
                    minWidth: { xs: "calc(100% - 24px)", md: 860 },
                    maxWidth: 960
                }
            }}
        >

            {/* ================================================= */}
            {/* TITLE */}
            {/* ================================================= */}

            <DialogTitle>
                New Student Admission
            </DialogTitle>


            {/* ================================================= */}
            {/* CONTENT */}
            {/* ================================================= */}

            <DialogContent
                dividers
                sx={{
                    pt: 3,
                    "& .MuiTextField-root": { minWidth: 0 },
                    "& .MuiInputBase-input": { overflow: "hidden", textOverflow: "ellipsis" },
                    "& .MuiGrid-container": { alignItems: "flex-start" }
                }}
            >

                {/* Alerts */}

                {error && (

                    <Alert
                        severity="error"
                        sx={{ mb: 2 }}
                    >
                        {error}
                    </Alert>

                )}


                {success && (

                    <Alert
                        severity="success"
                        sx={{ mb: 2 }}
                    >
                        {success}
                    </Alert>

                )}


                {/* Stepper */}

                <AdmissionStepper
                    activeStep={activeStep}
                />


                {/* ================================================= */}
                {/* STEP 1 - ACADEMIC DETAILS */}
                {/* ================================================= */}

                {activeStep === 0 && (

                    <Grid
                        container
                        spacing={2}
                        sx={{ mt: 1 }}
                    >

                        {/* Admission Number */}

                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                fullWidth
                                label="Admission Number"
                                value={admissionNumber}
                                disabled
                            />

                        </Grid>


                        {/* Academic Year */}

                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                select
                                fullWidth
                                label="Academic Year"
                                value={
                                    formData.academicYearId
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "academicYearId",
                                        e.target.value
                                    )
                                }
                                disabled={loading}
                            >

                                <MenuItem value="">
                                    Select Academic Year
                                </MenuItem>

                                {academicYears.map(
                                    (year) => (

                                        <MenuItem
                                            key={
                                                year.academic_year_id
                                            }
                                            value={
                                                year.academic_year_id
                                            }
                                        >
                                            {
                                                year.academic_year
                                            }
                                        </MenuItem>

                                    )
                                )}

                            </TextField>

                        </Grid>


                        {/* Board */}

                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                select
                                fullWidth
                                label="Board"
                                value={
                                    formData.boardId
                                }
                                onChange={
                                    handleBoardChange
                                }
                                disabled={loading}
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
                            md={4}
                        >

                            <TextField
                                select
                                fullWidth
                                label="Grade"
                                value={
                                    formData.gradeId
                                }
                                onChange={
                                    handleGradeChange
                                }
                                disabled={
                                    loading ||
                                    !formData.boardId
                                }
                            >

                                <MenuItem value="">

                                    {!formData.boardId
                                        ? "Select Board First"
                                        : grades.length === 0
                                            ? "No Grades Available"
                                            : "Select Grade"
                                    }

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


                        {/* Section */}

                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                select
                                fullWidth
                                label="Section"
                                value={
                                    formData.sectionId
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "sectionId",
                                        Number(
                                            e.target.value
                                        )
                                    )
                                }
                                disabled={
                                    loading ||
                                    !formData.gradeId ||
                                    sections.length === 0
                                }
                            >

                                <MenuItem value="">

                                    {!formData.gradeId
                                        ? "Select Grade First"
                                        : sections.length === 0
                                            ? "No Sections Available"
                                            : "Select Section"
                                    }

                                </MenuItem>


                                {sections.map(
                                    (section) => (

                                        <MenuItem
                                            key={
                                                section.section_id
                                            }
                                            value={
                                                section.section_id
                                            }
                                        >
                                            {
                                                section.section_name
                                            }
                                        </MenuItem>

                                    )
                                )}

                            </TextField>

                        </Grid>

                    </Grid>

                )}


                {/* ================================================= */}
                {/* STEP 2 - STUDENT DETAILS */}
                {/* ================================================= */}

                {activeStep === 1 && (

                    <Grid
                        container
                        spacing={2}
                        sx={{ mt: 1 }}
                    >

                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                fullWidth
                                label="First Name"
                                value={
                                    formData.firstName
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "firstName",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                fullWidth
                                label="Middle Name"
                                value={
                                    formData.middleName
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "middleName",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                fullWidth
                                label="Last Name"
                                value={
                                    formData.lastName
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "lastName",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                fullWidth
                                label="Date of Birth"
                                type="date"
                                value={
                                    formData.dateOfBirth
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "dateOfBirth",
                                        e.target.value
                                    )
                                }
                                InputLabelProps={{
                                    shrink: true
                                }}
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                select
                                fullWidth
                                label="Gender"
                                value={
                                    formData.gender
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "gender",
                                        e.target.value
                                    )
                                }
                            >

                                <MenuItem value="">
                                    Select Gender
                                </MenuItem>

                                <MenuItem value="MALE">
                                    Male
                                </MenuItem>

                                <MenuItem value="FEMALE">
                                    Female
                                </MenuItem>

                                <MenuItem value="OTHER">
                                    Other
                                </MenuItem>

                            </TextField>

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                select
                                fullWidth
                                label="Blood Group"
                                value={
                                    formData.bloodGroup
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "bloodGroup",
                                        e.target.value
                                    )
                                }
                            >

                                <MenuItem value="">
                                    Select Blood Group
                                </MenuItem>

                                {[
                                    "A+",
                                    "A-",
                                    "B+",
                                    "B-",
                                    "AB+",
                                    "AB-",
                                    "O+",
                                    "O-"
                                ].map(
                                    (group) => (

                                        <MenuItem
                                            key={group}
                                            value={group}
                                        >
                                            {group}
                                        </MenuItem>

                                    )
                                )}

                            </TextField>

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                fullWidth
                                label="UDISE Number"
                                value={
                                    formData.udiseNumber
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "udiseNumber",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                fullWidth
                                label="EMIS Number"
                                value={
                                    formData.emisNumber
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "emisNumber",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>

                    </Grid>

                )}


                {/* ================================================= */}
                {/* STEP 3 - PARENT DETAILS */}
                {/* ================================================= */}

                {activeStep === 2 && (

                    <Grid
                        container
                        spacing={2}
                        sx={{ mt: 1 }}
                    >

                        <Grid item xs={12}>

                            <Typography
                                variant="h6"
                                fontWeight="bold"
                            >
                                Father / Guardian Details
                            </Typography>

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                fullWidth
                                label="Father's Name"
                                value={
                                    formData.fatherName
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "fatherName",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                fullWidth
                                label="Father's Mobile Number"
                                type="tel"
                                value={
                                    formData.fatherMobile
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "fatherMobile",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                fullWidth
                                label="Father's Occupation"
                                value={
                                    formData.fatherOccupation
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "fatherOccupation",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                fullWidth
                                label="Father's Email"
                                type="email"
                                value={
                                    formData.fatherEmail
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "fatherEmail",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid item xs={12}>

                            <Typography
                                variant="h6"
                                fontWeight="bold"
                                sx={{ mt: 2 }}
                            >
                                Mother Details
                            </Typography>

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                fullWidth
                                label="Mother's Name"
                                value={
                                    formData.motherName
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "motherName",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                fullWidth
                                label="Mother's Mobile Number"
                                type="tel"
                                value={
                                    formData.motherMobile
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "motherMobile",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                fullWidth
                                label="Mother's Occupation"
                                value={
                                    formData.motherOccupation
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "motherOccupation",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={6}
                        >

                            <TextField
                                fullWidth
                                label="Mother's Email"
                                type="email"
                                value={
                                    formData.motherEmail
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "motherEmail",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid item xs={12}>

                            <Typography
                                variant="h6"
                                fontWeight="bold"
                                sx={{ mt: 2 }}
                            >
                                Address Details
                            </Typography>

                        </Grid>


                        <Grid
                            item
                            xs={12}
                        >

                            <TextField
                                fullWidth
                                label="Residential Address"
                                multiline
                                rows={3}
                                value={
                                    formData.address
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "address",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                fullWidth
                                label="City / Town"
                                value={
                                    formData.city
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "city",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                fullWidth
                                label="District"
                                value={
                                    formData.district
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "district",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>


                        <Grid
                            item
                            xs={12}
                            md={4}
                        >

                            <TextField
                                fullWidth
                                label="Pincode"
                                value={
                                    formData.pincode
                                }
                                onChange={(e) =>
                                    handleChange(
                                        "pincode",
                                        e.target.value
                                    )
                                }
                            />

                        </Grid>

                    </Grid>

                )}


                {/* ================================================= */}
                {/* STEP 4 - REVIEW */}
                {/* ================================================= */}

                {activeStep === 3 && (

                    <Box sx={{ mt: 2 }}>

                        {/* Academic */}

                        <Typography
                            variant="h6"
                            fontWeight="bold"
                        >
                            Academic Details
                        </Typography>

                        <Divider
                            sx={{ my: 1 }}
                        />

                        <Grid
                            container
                            spacing={2}
                        >

                            <Grid
                                item
                                xs={12}
                                md={6}
                            >
                                <Typography>
                                    <strong>
                                        Admission Number:
                                    </strong>{" "}
                                    {admissionNumber}
                                </Typography>
                            </Grid>


                            <Grid
                                item
                                xs={12}
                                md={6}
                            >
                                <Typography>
                                    <strong>
                                        Academic Year:
                                    </strong>{" "}
                                    {getAcademicYearName()}
                                </Typography>
                            </Grid>


                            <Grid
                                item
                                xs={12}
                                md={4}
                            >
                                <Typography>
                                    <strong>
                                        Board:
                                    </strong>{" "}
                                    {getBoardName()}
                                </Typography>
                            </Grid>


                            <Grid
                                item
                                xs={12}
                                md={4}
                            >
                                <Typography>
                                    <strong>
                                        Grade:
                                    </strong>{" "}
                                    {getGradeName()}
                                </Typography>
                            </Grid>


                            <Grid
                                item
                                xs={12}
                                md={4}
                            >
                                <Typography>
                                    <strong>
                                        Section:
                                    </strong>{" "}
                                    {getSectionName()}
                                </Typography>
                            </Grid>

                        </Grid>


                        {/* Student */}

                        <Typography
                            variant="h6"
                            fontWeight="bold"
                            sx={{ mt: 4 }}
                        >
                            Student Details
                        </Typography>

                        <Divider
                            sx={{ my: 1 }}
                        />


                        <Typography>
                            <strong>
                                Name:
                            </strong>{" "}
                            {formData.firstName}{" "}
                            {formData.middleName}{" "}
                            {formData.lastName}
                        </Typography>


                        <Typography sx={{ mt: 1 }}>
                            <strong>
                                Date of Birth:
                            </strong>{" "}
                            {formData.dateOfBirth || "-"}
                        </Typography>


                        <Typography sx={{ mt: 1 }}>
                            <strong>
                                Gender:
                            </strong>{" "}
                            {formData.gender || "-"}
                        </Typography>


                        <Typography sx={{ mt: 1 }}>
                            <strong>
                                Blood Group:
                            </strong>{" "}
                            {formData.bloodGroup || "-"}
                        </Typography>


                        <Typography sx={{ mt: 1 }}>
                            <strong>
                                UDISE:
                            </strong>{" "}
                            {formData.udiseNumber || "-"}
                        </Typography>


                        <Typography sx={{ mt: 1 }}>
                            <strong>
                                EMIS:
                            </strong>{" "}
                            {formData.emisNumber || "-"}
                        </Typography>


                        {/* Parent */}

                        <Typography
                            variant="h6"
                            fontWeight="bold"
                            sx={{ mt: 4 }}
                        >
                            Parent Details
                        </Typography>

                        <Divider
                            sx={{ my: 1 }}
                        />


                        <Typography>
                            <strong>
                                Father's Name:
                            </strong>{" "}
                            {formData.fatherName || "-"}
                        </Typography>


                        <Typography sx={{ mt: 1 }}>
                            <strong>
                                Father's Mobile:
                            </strong>{" "}
                            {formData.fatherMobile || "-"}
                        </Typography>


                        <Typography sx={{ mt: 1 }}>
                            <strong>
                                Mother's Name:
                            </strong>{" "}
                            {formData.motherName || "-"}
                        </Typography>


                        <Typography sx={{ mt: 1 }}>
                            <strong>
                                Mother's Mobile:
                            </strong>{" "}
                            {formData.motherMobile || "-"}
                        </Typography>


                        {/* Address */}

                        <Typography
                            variant="h6"
                            fontWeight="bold"
                            sx={{ mt: 4 }}
                        >
                            Address Details
                        </Typography>

                        <Divider
                            sx={{ my: 1 }}
                        />


                        <Typography>
                            <strong>
                                Address:
                            </strong>{" "}
                            {formData.address || "-"}
                        </Typography>


                        <Typography sx={{ mt: 1 }}>
                            <strong>
                                City:
                            </strong>{" "}
                            {formData.city || "-"}{" "}
                            |{" "}
                            <strong>
                                District:
                            </strong>{" "}
                            {formData.district || "-"}{" "}
                            |{" "}
                            <strong>
                                Pincode:
                            </strong>{" "}
                            {formData.pincode || "-"}
                        </Typography>

                    </Box>

                )}

            </DialogContent>


            {/* ================================================= */}
            {/* DIALOG ACTIONS */}
            {/* ================================================= */}

            <DialogActions>

                <Button
                    onClick={onClose}
                    disabled={loading}
                >
                    Cancel
                </Button>


                {activeStep > 0 && (

                    <Button
                        onClick={handleBack}
                        disabled={loading}
                    >
                        Back
                    </Button>

                )}


                {activeStep < 3 && (

                    <Button
                        variant="contained"
                        onClick={handleNext}
                        disabled={loading}
                    >
                        Next
                    </Button>

                )}


                {activeStep === 3 && (

                    <Button
                        variant="contained"
                        color="success"
                        onClick={handleSubmit}
                        disabled={loading}
                        startIcon={
                            loading
                                ? (
                                    <CircularProgress
                                        size={20}
                                        color="inherit"
                                    />
                                )
                                : null
                        }
                    >
                        {loading
                            ? "Submitting..."
                            : "Submit Admission"
                        }
                    </Button>

                )}

            </DialogActions>

        </Dialog>

    );

}


export default AdmissionDialog;
