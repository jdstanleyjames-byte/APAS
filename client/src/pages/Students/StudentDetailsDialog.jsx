import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Typography,
    Grid,
    Box,
    Divider
} from "@mui/material";


function StudentDetailsDialog({
    open,
    student,
    onClose,
    onPrint
}) {

    // =========================================================
    // NO STUDENT SELECTED
    // =========================================================

    if (!student) {

        return null;

    }


    // =========================================================
    // HELPER FUNCTION
    // =========================================================

    const displayValue = (value) => {

        return value !== null &&
            value !== undefined &&
            String(value).trim() !== ""

            ? value

            : "-";

    };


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
                    Student Details
                </Typography>

                <Typography
                    variant="body2"
                    color="text.secondary"
                >
                    Admission Number:{" "}
                    {displayValue(
                        student.admission_number
                    )}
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


                <Divider
                    sx={{
                        mb: 2
                    }}
                />


                <Grid
                    container
                    spacing={2}
                >

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Admission Number:
                            </strong>{" "}
                            {displayValue(
                                student.admission_number
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Academic Year:
                            </strong>{" "}
                            {displayValue(
                                student.academic_year
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <Typography>
                            <strong>
                                Board:
                            </strong>{" "}
                            {displayValue(
                                student.board_name
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <Typography>
                            <strong>
                                Grade:
                            </strong>{" "}
                            {displayValue(
                                student.grade_name
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <Typography>
                            <strong>
                                Section:
                            </strong>{" "}
                            {displayValue(
                                student.section_name
                            )}
                        </Typography>

                    </Grid>

                </Grid>


                {/* ================================================= */}
                {/* STUDENT DETAILS */}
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


                <Divider
                    sx={{
                        mb: 2
                    }}
                />


                <Grid
                    container
                    spacing={2}
                >

                    <Grid
                        item
                        xs={12}
                    >

                        <Typography>
                            <strong>
                                Full Name:
                            </strong>{" "}
                            {displayValue(
    [
        student.first_name,
        student.middle_name,
        student.last_name
    ]
        .filter(Boolean)
        .join(" ")
)}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Date of Birth:
                            </strong>{" "}
                            {displayValue(
                                student.date_of_birth
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Gender:
                            </strong>{" "}
                            {displayValue(
                                student.gender
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <Typography>
                            <strong>
                                Blood Group:
                            </strong>{" "}
                            {displayValue(
                                student.blood_group
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <Typography>
                            <strong>
                                UDISE Number:
                            </strong>{" "}
                            {displayValue(
                                student.udise_number
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={4}
                    >

                        <Typography>
                            <strong>
                                EMIS Number:
                            </strong>{" "}
                            {displayValue(
                                student.emis_number
                            )}
                        </Typography>

                    </Grid>

                </Grid>


                {/* ================================================= */}
                {/* PARENT DETAILS */}
                {/* ================================================= */}

                <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{
                        mt: 4,
                        mb: 1
                    }}
                >
                    Parent / Guardian Details
                </Typography>


                <Divider
                    sx={{
                        mb: 2
                    }}
                />


                <Grid
                    container
                    spacing={2}
                >

                    {/* Father */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Father's Name:
                            </strong>{" "}
                            {displayValue(
                                student.father_name
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Father's Mobile:
                            </strong>{" "}
                            {displayValue(
                                student.father_mobile
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Father's Occupation:
                            </strong>{" "}
                            {displayValue(
                                student.father_occupation
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Father's Email:
                            </strong>{" "}
                            {displayValue(
                                student.father_email
                            )}
                        </Typography>

                    </Grid>


                    {/* Mother */}

                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Mother's Name:
                            </strong>{" "}
                            {displayValue(
                                student.mother_name
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Mother's Mobile:
                            </strong>{" "}
                            {displayValue(
                                student.mother_mobile
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Mother's Occupation:
                            </strong>{" "}
                            {displayValue(
                                student.mother_occupation
                            )}
                        </Typography>

                    </Grid>


                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >

                        <Typography>
                            <strong>
                                Mother's Email:
                            </strong>{" "}
                            {displayValue(
                                student.mother_email
                            )}
                        </Typography>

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


                <Divider
                    sx={{
                        mb: 2
                    }}
                />


                <Box>

                    <Typography>

                        <strong>
                            Residential Address:
                        </strong>{" "}

                        {displayValue(
                            student.address ||
                            student.residential_address
                        )}

                    </Typography>


                    <Typography
                        sx={{
                            mt: 1
                        }}
                    >

                        <strong>
                            City / Town:
                        </strong>{" "}

                        {displayValue(
                            student.city
                        )}

                    </Typography>


                    <Typography
                        sx={{
                            mt: 1
                        }}
                    >

                        <strong>
                            District:
                        </strong>{" "}

                        {displayValue(
                            student.district
                        )}

                    </Typography>


                    <Typography
                        sx={{
                            mt: 1
                        }}
                    >

                        <strong>
                            Pincode:
                        </strong>{" "}

                        {displayValue(
                            student.pincode
                        )}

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
                    Close
                </Button>


                <Button
                    variant="contained"
                    onClick={() =>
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