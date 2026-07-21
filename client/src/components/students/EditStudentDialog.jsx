import { useEffect, useState } from "react";

import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    MenuItem,
    Grid,
    Typography,
    Divider,
    Box
} from "@mui/material";


function EditStudentDialog({
    open,
    student,
    onClose,
    onSave
}) {

    // =========================================================
    // LOCAL FORM STATE
    // =========================================================

    const [formData, setFormData] = useState({});


    // =========================================================
    // LOAD STUDENT DATA INTO FORM
    // =========================================================

    useEffect(() => {

        if (student) {

            setFormData({

                // ---------------------------------------------
                // IDENTIFICATION
                // ---------------------------------------------

                student_id:
                    student.student_id || "",

                admission_number:
                    student.admission_number || "",


                // ---------------------------------------------
                // ACADEMIC
                // ---------------------------------------------

                academic_year:
                    student.academic_year || "",

                academic_year_id:
                    student.academic_year_id || "",

                board_id:
                    student.board_id || "",

                board_name:
                    student.board_name || "",

                grade_id:
                    student.grade_id || "",

                grade_name:
                    student.grade_name || "",

                section_id:
                    student.section_id || "",

                section_name:
                    student.section_name || "",

                roll_number:
                    student.roll_number || "",

                student_status:
                    student.student_status || "ACTIVE",


                // ---------------------------------------------
                // STUDENT INFORMATION
                // ---------------------------------------------

                first_name:
                    student.first_name || "",

                middle_name:
                    student.middle_name || "",

                last_name:
                    student.last_name || "",

                date_of_birth:
                    student.date_of_birth
                        ? student.date_of_birth.split("T")[0]
                        : "",

                gender:
                    student.gender || "",

                blood_group:
                    student.blood_group || "",

                udise_number:
                    student.udise_number || "",

                emis_number:
                    student.emis_number || "",


                // ---------------------------------------------
                // FATHER DETAILS
                // ---------------------------------------------

                father_name:
                    student.father_name || "",

                father_qualification:
                    student.father_qualification || "",

                father_occupation:
                    student.father_occupation || "",

                father_designation:
                    student.father_designation || "",

                father_company:
                    student.father_company || "",

                father_mobile:
                    student.father_mobile || "",

                father_email:
                    student.father_email || "",


                // ---------------------------------------------
                // MOTHER DETAILS
                // ---------------------------------------------

                mother_name:
                    student.mother_name || "",

                mother_qualification:
                    student.mother_qualification || "",

                mother_occupation:
                    student.mother_occupation || "",

                mother_designation:
                    student.mother_designation || "",

                mother_company:
                    student.mother_company || "",

                mother_mobile:
                    student.mother_mobile || "",

                mother_email:
                    student.mother_email || "",


                // ---------------------------------------------
                // ADDRESS
                // ---------------------------------------------

                address:
                    student.address ||
                    student.residential_address ||
                    "",

                residential_address:
                    student.residential_address ||
                    student.address ||
                    "",

                city:
                    student.city || "",

                district:
                    student.district || "",

                pincode:
                    student.pincode || "",


                // ---------------------------------------------
                // PHOTO
                // ---------------------------------------------

                photo_url:
                    student.photo_url || ""

            });

        }

    }, [student]);


    // =========================================================
    // HANDLE FIELD CHANGE
    // =========================================================

    const handleChange = (event) => {

        const {
            name,
            value
        } = event.target;


        setFormData((previousData) => ({

            ...previousData,

            [name]: value

        }));

    };


    // =========================================================
    // HANDLE SAVE
    // =========================================================

    const handleSave = () => {

        console.log(
            "Edited Student Data:",
            formData
        );


        if (onSave) {

            onSave(formData);

        }

    };


    // =========================================================
    // NO STUDENT SELECTED
    // =========================================================

    if (!student) {

        return null;

    }


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="md"
        >

            {/* ================================================= */}
            {/* TITLE */}
            {/* ================================================= */}

            <DialogTitle>

                <Typography
                    variant="h5"
                    fontWeight="bold"
                >
                    Edit Student
                </Typography>


                <Typography
                    variant="body2"
                    color="text.secondary"
                >
                    Admission Number:{" "}

                    {formData.admission_number || "-"}

                </Typography>

            </DialogTitle>


            {/* ================================================= */}
            {/* CONTENT */}
            {/* ================================================= */}

            <DialogContent>

                {/* ================================================= */}
                {/* ACADEMIC DETAILS */}
                {/* ================================================= */}

                <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                        mt: 1,
                        mb: 1
                    }}
                >
                    Academic Details
                </Typography>


                <Divider sx={{ mb: 2 }} />


                <Grid
                    container
                    spacing={2}
                >

                    {/* Academic Year */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Academic Year"
                            value={
                                formData.academic_year || ""
                            }
                            disabled
                        />

                    </Grid>


                    {/* Board */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Board"
                            value={
                                formData.board_name || ""
                            }
                            disabled
                        />

                    </Grid>


                    {/* Grade */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Grade"
                            value={
                                formData.grade_name || ""
                            }
                            disabled
                        />

                    </Grid>


                    {/* Section */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Section"
                            value={
                                formData.section_name || ""
                            }
                            disabled
                        />

                    </Grid>


                    {/* Roll Number */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Roll Number"
                            name="roll_number"
                            value={
                                formData.roll_number || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Status */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            select
                            label="Status"
                            name="student_status"
                            value={
                                formData.student_status ||
                                "ACTIVE"
                            }
                            onChange={
                                handleChange
                            }
                        >

                            <MenuItem value="ACTIVE">
                                Active
                            </MenuItem>

                            <MenuItem value="INACTIVE">
                                Inactive
                            </MenuItem>

                            <MenuItem value="TRANSFERRED">
                                Transferred
                            </MenuItem>

                            <MenuItem value="LEFT">
                                Left School
                            </MenuItem>

                        </TextField>

                    </Grid>

                </Grid>


                {/* ================================================= */}
                {/* STUDENT INFORMATION */}
                {/* ================================================= */}

                <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                        mt: 4,
                        mb: 1
                    }}
                >
                    Student Information
                </Typography>


                <Divider sx={{ mb: 2 }} />


                <Grid
                    container
                    spacing={2}
                >

                    {/* First Name */}

                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="First Name"
                            name="first_name"
                            value={
                                formData.first_name || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Middle Name */}

                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="Middle Name"
                            name="middle_name"
                            value={
                                formData.middle_name || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Last Name */}

                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="Last Name"
                            name="last_name"
                            value={
                                formData.last_name || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Date of Birth */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            type="date"
                            label="Date of Birth"
                            name="date_of_birth"
                            value={
                                formData.date_of_birth || ""
                            }
                            onChange={
                                handleChange
                            }
                            InputLabelProps={{
                                shrink: true
                            }}
                        />

                    </Grid>


                    {/* Gender */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            select
                            label="Gender"
                            name="gender"
                            value={
                                formData.gender || ""
                            }
                            onChange={
                                handleChange
                            }
                        >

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


                    {/* Blood Group */}

                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            select
                            label="Blood Group"
                            name="blood_group"
                            value={
                                formData.blood_group || ""
                            }
                            onChange={
                                handleChange
                            }
                        >

                            <MenuItem value="">
                                Not Specified
                            </MenuItem>

                            <MenuItem value="A+">
                                A+
                            </MenuItem>

                            <MenuItem value="A-">
                                A-
                            </MenuItem>

                            <MenuItem value="B+">
                                B+
                            </MenuItem>

                            <MenuItem value="B-">
                                B-
                            </MenuItem>

                            <MenuItem value="AB+">
                                AB+
                            </MenuItem>

                            <MenuItem value="AB-">
                                AB-
                            </MenuItem>

                            <MenuItem value="O+">
                                O+
                            </MenuItem>

                            <MenuItem value="O-">
                                O-
                            </MenuItem>

                        </TextField>

                    </Grid>


                    {/* UDISE */}

                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="UDISE Number"
                            name="udise_number"
                            value={
                                formData.udise_number || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* EMIS */}

                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="EMIS Number"
                            name="emis_number"
                            value={
                                formData.emis_number || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>

                </Grid>


                {/* ================================================= */}
                {/* FATHER DETAILS */}
                {/* ================================================= */}

                <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                        mt: 4,
                        mb: 1
                    }}
                >
                    Father's Details
                </Typography>


                <Divider sx={{ mb: 2 }} />


                <Grid
                    container
                    spacing={2}
                >

                    {/* Father's Name */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Name"
                            name="father_name"
                            value={
                                formData.father_name || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Qualification */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Qualification"
                            name="father_qualification"
                            value={
                                formData.father_qualification || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Occupation */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Occupation"
                            name="father_occupation"
                            value={
                                formData.father_occupation || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Designation */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Designation"
                            name="father_designation"
                            value={
                                formData.father_designation || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Company */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Company"
                            name="father_company"
                            value={
                                formData.father_company || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Mobile */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Mobile"
                            name="father_mobile"
                            value={
                                formData.father_mobile || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Email */}

                    <Grid
                        item
                        xs={12}
                    >

                        <TextField
                            fullWidth
                            type="email"
                            label="Father's Email"
                            name="father_email"
                            value={
                                formData.father_email || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>

                </Grid>


                {/* ================================================= */}
                {/* MOTHER DETAILS */}
                {/* ================================================= */}

                <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                        mt: 4,
                        mb: 1
                    }}
                >
                    Mother's Details
                </Typography>


                <Divider sx={{ mb: 2 }} />


                <Grid
                    container
                    spacing={2}
                >

                    {/* Mother's Name */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Name"
                            name="mother_name"
                            value={
                                formData.mother_name || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Qualification */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Qualification"
                            name="mother_qualification"
                            value={
                                formData.mother_qualification || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Occupation */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Occupation"
                            name="mother_occupation"
                            value={
                                formData.mother_occupation || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Designation */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Designation"
                            name="mother_designation"
                            value={
                                formData.mother_designation || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Company */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Company"
                            name="mother_company"
                            value={
                                formData.mother_company || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Mobile */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Mobile"
                            name="mother_mobile"
                            value={
                                formData.mother_mobile || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Email */}

                    <Grid
                        item
                        xs={12}
                    >

                        <TextField
                            fullWidth
                            type="email"
                            label="Mother's Email"
                            name="mother_email"
                            value={
                                formData.mother_email || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>

                </Grid>


                {/* ================================================= */}
                {/* ADDRESS DETAILS */}
                {/* ================================================= */}

                <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                        mt: 4,
                        mb: 1
                    }}
                >
                    Address Details
                </Typography>


                <Divider sx={{ mb: 2 }} />


                <Grid
                    container
                    spacing={2}
                >

                    {/* Address */}

                    <Grid
                        item
                        xs={12}
                    >

                        <TextField
                            fullWidth
                            multiline
                            minRows={3}
                            label="Residential Address"
                            name="address"
                            value={
                                formData.address || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* City */}

                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="City / Town"
                            name="city"
                            value={
                                formData.city || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* District */}

                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="District"
                            name="district"
                            value={
                                formData.district || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>


                    {/* Pincode */}

                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="Pincode"
                            name="pincode"
                            value={
                                formData.pincode || ""
                            }
                            onChange={
                                handleChange
                            }
                        />

                    </Grid>

                </Grid>


                {/* ================================================= */}
                {/* INFORMATION MESSAGE */}
                {/* ================================================= */}

                <Box
                    sx={{
                        mt: 3,
                        p: 2,
                        bgcolor: "action.hover",
                        borderRadius: 1
                    }}
                >

                    <Typography
                        variant="body2"
                        color="text.secondary"
                    >

                        Academic Year, Board, Grade and Section
                        are currently locked. These fields should
                        be changed through the appropriate academic
                        management process.

                    </Typography>

                </Box>

            </DialogContent>


            {/* ================================================= */}
            {/* ACTIONS */}
            {/* ================================================= */}

            <DialogActions
                sx={{
                    px: 3,
                    pb: 2
                }}
            >

                <Button
                    onClick={onClose}
                >
                    Cancel
                </Button>


                <Button
                    variant="contained"
                    onClick={handleSave}
                >
                    Save Changes
                </Button>

            </DialogActions>

        </Dialog>

    );

}


export default EditStudentDialog;