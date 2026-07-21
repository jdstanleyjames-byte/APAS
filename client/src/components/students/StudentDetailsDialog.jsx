import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Divider,
    Grid,
    Box,
    Chip,
    Paper
} from "@mui/material";

import PrintIcon from "@mui/icons-material/Print";

function StudentDetailsDialog({
    open,
    onClose,
    student,
    onPrint
}) {

    // =========================================================
    // NO STUDENT SELECTED
    // =========================================================

    if (!student) {
        return null;
    }


    // =========================================================
    // HELPER - DISPLAY VALUE
    // =========================================================

    const displayValue = (value) => {

        if (
            value === null ||
            value === undefined ||
            String(value).trim() === ""
        ) {
            return "-";
        }

        return value;
    };


    // =========================================================
    // FORMAT DATE
    // =========================================================

    const formatDate = (date) => {

        if (!date) {
            return "-";
        }

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "long",
                year: "numeric"
            }
        );

    };


    // =========================================================
    // SECTION HEADER
    // =========================================================

    const SectionHeader = ({
        title
    }) => (

        <Box
            sx={{
                mt: 4,
                mb: 2
            }}
        >

            <Typography
                variant="h6"
                fontWeight="bold"
            >
                {title}
            </Typography>

            <Divider
                sx={{
                    mt: 1
                }}
            />

        </Box>

    );


    // =========================================================
    // INFORMATION ITEM
    // =========================================================

    const InfoItem = ({
        label,
        value,
        xs = 12,
        md = 6
    }) => (

        <Grid
            item
            xs={xs}
            md={md}
        >

            <Box
                sx={{
                    p: 1.5,
                    borderRadius: 1,
                    backgroundColor: "grey.50",
                    border: "1px solid",
                    borderColor: "divider",
                    height: "100%"
                }}
            >

                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                        display: "block",
                        mb: 0.5
                    }}
                >
                    {label}
                </Typography>

                <Typography
                    variant="body1"
                    fontWeight="500"
                >
                    {displayValue(value)}
                </Typography>

            </Box>

        </Grid>

    );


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
            {/* HEADER */}
            {/* ================================================= */}

            <DialogTitle
                sx={{
                    pb: 2
                }}
            >

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 2
                    }}
                >

                    <Box>

                        <Typography
                            variant="h5"
                            fontWeight="bold"
                        >
                            Student Details
                        </Typography>

                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                                mt: 0.5
                            }}
                        >
                            Admission Number:{" "}
                            <strong>
                                {displayValue(
                                    student.admission_number
                                )}
                            </strong>
                        </Typography>

                    </Box>


                    <Chip
                        label={
                            displayValue(
                                student.student_status
                            )
                        }
                        color={
                            student.student_status === "ACTIVE"
                                ? "success"
                                : "default"
                        }
                        size="small"
                    />

                </Box>

            </DialogTitle>


            {/* ================================================= */}
            {/* CONTENT */}
            {/* ================================================= */}

            <DialogContent
                dividers
            >

                {/* ================================================= */}
                {/* ACADEMIC DETAILS */}
                {/* ================================================= */}

                <SectionHeader
                    title="Academic Information"
                />

                <Grid
                    container
                    spacing={2}
                >

                    <InfoItem
                        label="Admission Number"
                        value={
                            student.admission_number
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Academic Year"
                        value={
                            student.academic_year
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Board"
                        value={
                            student.board_name
                        }
                        md={4}
                    />

                    <InfoItem
                        label="Grade"
                        value={
                            student.grade_name
                        }
                        md={4}
                    />

                    <InfoItem
                        label="Section"
                        value={
                            student.section_name
                        }
                        md={4}
                    />

                    <InfoItem
                        label="Roll Number"
                        value={
                            student.roll_number
                        }
                        md={4}
                    />

                </Grid>


                {/* ================================================= */}
                {/* STUDENT INFORMATION */}
                {/* ================================================= */}

                <SectionHeader
                    title="Student Information"
                />

                <Grid
                    container
                    spacing={2}
                >

                    <InfoItem
                        label="First Name"
                        value={
                            student.first_name
                        }
                        md={4}
                    />

                    <InfoItem
                        label="Middle Name"
                        value={
                            student.middle_name
                        }
                        md={4}
                    />

                    <InfoItem
                        label="Last Name"
                        value={
                            student.last_name
                        }
                        md={4}
                    />

                    <InfoItem
                        label="Date of Birth"
                        value={
                            formatDate(
                                student.date_of_birth
                            )
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Gender"
                        value={
                            student.gender
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Blood Group"
                        value={
                            student.blood_group
                        }
                        md={4}
                    />

                    <InfoItem
                        label="UDISE Number"
                        value={
                            student.udise_number
                        }
                        md={4}
                    />

                    <InfoItem
                        label="EMIS Number"
                        value={
                            student.emis_number
                        }
                        md={4}
                    />

                </Grid>


                {/* ================================================= */}
                {/* PARENT / GUARDIAN DETAILS */}
                {/* ================================================= */}

                <SectionHeader
                    title="Parent / Guardian Information"
                />

                <Grid
                    container
                    spacing={2}
                >

                    <InfoItem
                        label="Father's Name"
                        value={
                            student.father_name
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Father's Mobile"
                        value={
                            student.father_mobile
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Father's Occupation"
                        value={
                            student.father_occupation
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Father's Email"
                        value={
                            student.father_email
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Mother's Name"
                        value={
                            student.mother_name
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Mother's Mobile"
                        value={
                            student.mother_mobile
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Mother's Occupation"
                        value={
                            student.mother_occupation
                        }
                        md={6}
                    />

                    <InfoItem
                        label="Mother's Email"
                        value={
                            student.mother_email
                        }
                        md={6}
                    />

                </Grid>


                {/* ================================================= */}
                {/* ADDRESS DETAILS */}
                {/* ================================================= */}

                <SectionHeader
                    title="Address Information"
                />

                <Grid
                    container
                    spacing={2}
                >

                    <InfoItem
                        label="Residential Address"
                        value={
                            student.address ||
                            student.residential_address
                        }
                        md={12}
                    />

                    <InfoItem
                        label="City / Town"
                        value={
                            student.city
                        }
                        md={4}
                    />

                    <InfoItem
                        label="District"
                        value={
                            student.district
                        }
                        md={4}
                    />

                    <InfoItem
                        label="Pincode"
                        value={
                            student.pincode
                        }
                        md={4}
                    />

                </Grid>


                {/* ================================================= */}
                {/* ADMISSION STATUS */}
                {/* ================================================= */}

                <SectionHeader
                    title="Admission Status"
                />

                <Paper
                    variant="outlined"
                    sx={{
                        p: 2,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between"
                    }}
                >

                    <Typography
                        fontWeight="500"
                    >
                        Current Student Status
                    </Typography>

                    <Chip
                        label={
                            displayValue(
                                student.student_status
                            )
                        }
                        color={
                            student.student_status === "ACTIVE"
                                ? "success"
                                : "default"
                        }
                    />

                </Paper>

            </DialogContent>


            {/* ================================================= */}
            {/* ACTIONS */}
            {/* ================================================= */}

            <DialogActions
                sx={{
                    px: 3,
                    py: 2
                }}
            >

                <Button
                    onClick={onClose}
                >
                    Close
                </Button>


                <Button
                    variant="contained"
                    startIcon={
                        <PrintIcon />
                    }
                    onClick={() =>
                        onPrint &&
                        onPrint(student)
                    }
                >
                    Print Admission Form
                </Button>

            </DialogActions>

        </Dialog>

    );

}


export default StudentDetailsDialog;
