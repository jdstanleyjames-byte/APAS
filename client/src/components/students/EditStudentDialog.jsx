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
    Divider
} from "@mui/material";

function EditStudentDialog({
    open,
    student,
    onClose,
    onSave
}) {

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
                    {student.admission_number}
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

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Academic Year"
                            value={
                                student.academic_year || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Board"
                            value={
                                student.board_name || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Grade"
                            value={
                                student.grade_name || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Section"
                            value={
                                student.section_name || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Roll Number"
                            value={
                                student.roll_number || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Status"
                            value={
                                student.student_status || ""
                            }
                            disabled
                        />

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

                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="First Name"
                            value={
                                student.first_name || ""
                            }
                            disabled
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
                                student.middle_name || ""
                            }
                            disabled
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
                                student.last_name || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Date of Birth"
                            value={
                                student.date_of_birth
                                    ? student.date_of_birth
                                        .split("T")[0]
                                    : ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Gender"
                            value={
                                student.gender || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="Blood Group"
                            value={
                                student.blood_group || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="UDISE Number"
                            value={
                                student.udise_number || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <TextField
                            fullWidth
                            label="EMIS Number"
                            value={
                                student.emis_number || ""
                            }
                            disabled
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

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Name"
                            value={
                                student.father_name || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Qualification"
                            value={
                                student.father_qualification || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Occupation"
                            value={
                                student.father_occupation || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Designation"
                            value={
                                student.father_designation || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Company"
                            value={
                                student.father_company || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Father's Mobile"
                            value={
                                student.father_mobile || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                    >

                        <TextField
                            fullWidth
                            label="Father's Email"
                            value={
                                student.father_email || ""
                            }
                            disabled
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

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Name"
                            value={
                                student.mother_name || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Qualification"
                            value={
                                student.mother_qualification || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Occupation"
                            value={
                                student.mother_occupation || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Designation"
                            value={
                                student.mother_designation || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Company"
                            value={
                                student.mother_company || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Mobile"
                            value={
                                student.mother_mobile || ""
                            }
                            disabled
                        />

                    </Grid>


                    <Grid
                        item
                        xs={12}
                    >

                        <TextField
                            fullWidth
                            label="Mother's Email"
                            value={
                                student.mother_email || ""
                            }
                            disabled
                        />

                    </Grid>

                </Grid>


                {/* ================================================= */}
                {/* ADDRESS */}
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


                <TextField
                    fullWidth
                    multiline
                    minRows={3}
                    label="Residential Address"
                    value={
                        student.residential_address ||
                        student.address ||
                        ""
                    }
                    disabled
                />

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
                    onClick={() =>
                        onSave(student)
                    }
                >
                    Save Changes
                </Button>

            </DialogActions>

        </Dialog>

    );

}

export default EditStudentDialog;