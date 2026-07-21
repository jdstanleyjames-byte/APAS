import React from "react";
import {
    Box,
    Typography,
    Divider
} from "@mui/material";

function AdmissionPrint({ student }) {

    if (!student) {
        return null;
    }

    const displayValue = (value) => {

        return value !== null &&
            value !== undefined &&
            String(value).trim() !== ""
            ? value
            : "-";

    };

    return (

        <Box
            sx={{
                width: "210mm",
                minHeight: "297mm",
                padding: "15mm",
                backgroundColor: "#fff",
                color: "#000",
                margin: "0 auto",
                boxSizing: "border-box",

                "@media print": {

                    width: "210mm",
                    minHeight: "297mm",
                    margin: 0,
                    padding: "15mm",

                    "@page": {
                        size: "A4",
                        margin: 0
                    }
                }
            }}
        >

            {/* ============================= */}
            {/* SCHOOL HEADER */}
            {/* ============================= */}

            <Box
                sx={{
                    textAlign: "center",
                    mb: 2
                }}
            >

                <Typography
                    variant="h5"
                    fontWeight="bold"
                >
                    ST. JOSEPH PUBLIC SCHOOL
                </Typography>

                <Typography
                    variant="body2"
                >
                    CBSE - Omalur
                </Typography>

                <Typography
                    variant="body2"
                >
                    Salem - Bengaluru Highway
                </Typography>

            </Box>


            <Divider
                sx={{
                    borderColor: "#000",
                    borderWidth: 1
                }}
            />


            {/* ============================= */}
            {/* FORM TITLE */}
            {/* ============================= */}

            <Typography
                variant="h6"
                fontWeight="bold"
                sx={{
                    textAlign: "center",
                    mt: 2,
                    mb: 2
                }}
            >
                STUDENT ADMISSION FORM
            </Typography>


            {/* ============================= */}
            {/* ADMISSION DETAILS */}
            {/* ============================= */}

            <Typography
                fontWeight="bold"
                sx={{
                    mb: 1
                }}
            >
                Admission Details
            </Typography>

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns:
                        "1fr 1fr",
                    gap: 1,
                    mb: 3
                }}
            >

                <Typography>
                    <strong>
                        Admission Number:
                    </strong>{" "}
                    {displayValue(
                        student.admission_number
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Academic Year:
                    </strong>{" "}
                    {displayValue(
                        student.academic_year
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Board:
                    </strong>{" "}
                    {displayValue(
                        student.board_name
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Grade:
                    </strong>{" "}
                    {displayValue(
                        student.grade_name
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Section:
                    </strong>{" "}
                    {displayValue(
                        student.section_name
                    )}
                </Typography>

            </Box>


            {/* ============================= */}
            {/* STUDENT INFORMATION */}
            {/* ============================= */}

            <Typography
                fontWeight="bold"
                sx={{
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

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns:
                        "1fr 1fr",
                    gap: 1.5,
                    mb: 3
                }}
            >

                <Typography>
                    <strong>
                        First Name:
                    </strong>{" "}
                    {displayValue(
                        student.first_name
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Middle Name:
                    </strong>{" "}
                    {displayValue(
                        student.middle_name
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Last Name:
                    </strong>{" "}
                    {displayValue(
                        student.last_name
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Date of Birth:
                    </strong>{" "}
                    {displayValue(
                        student.date_of_birth
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Gender:
                    </strong>{" "}
                    {displayValue(
                        student.gender
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Blood Group:
                    </strong>{" "}
                    {displayValue(
                        student.blood_group
                    )}
                </Typography>

                <Typography>
                    <strong>
                        UDISE Number:
                    </strong>{" "}
                    {displayValue(
                        student.udise_number
                    )}
                </Typography>

                <Typography>
                    <strong>
                        EMIS Number:
                    </strong>{" "}
                    {displayValue(
                        student.emis_number
                    )}
                </Typography>

            </Box>


            {/* ============================= */}
            {/* PARENT DETAILS */}
            {/* ============================= */}

            <Typography
                fontWeight="bold"
                sx={{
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

            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns:
                        "1fr 1fr",
                    gap: 1.5,
                    mb: 3
                }}
            >

                <Typography>
                    <strong>
                        Father's Name:
                    </strong>{" "}
                    {displayValue(
                        student.father_name
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Father's Mobile:
                    </strong>{" "}
                    {displayValue(
                        student.father_mobile
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Father's Occupation:
                    </strong>{" "}
                    {displayValue(
                        student.father_occupation
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Father's Email:
                    </strong>{" "}
                    {displayValue(
                        student.father_email
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Mother's Name:
                    </strong>{" "}
                    {displayValue(
                        student.mother_name
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Mother's Mobile:
                    </strong>{" "}
                    {displayValue(
                        student.mother_mobile
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Mother's Occupation:
                    </strong>{" "}
                    {displayValue(
                        student.mother_occupation
                    )}
                </Typography>

                <Typography>
                    <strong>
                        Mother's Email:
                    </strong>{" "}
                    {displayValue(
                        student.mother_email
                    )}
                </Typography>

            </Box>


            {/* ============================= */}
            {/* ADDRESS */}
            {/* ============================= */}

            <Typography
                fontWeight="bold"
                sx={{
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

            <Typography
                sx={{
                    mb: 1
                }}
            >
                <strong>
                    Address:
                </strong>{" "}
                {displayValue(
                    student.address ||
                    student.residential_address
                )}
            </Typography>

            <Typography
                sx={{
                    mb: 3
                }}
            >
                <strong>
                    City:
                </strong>{" "}
                {displayValue(student.city)}
                {"   "}
                <strong>
                    District:
                </strong>{" "}
                {displayValue(student.district)}
                {"   "}
                <strong>
                    Pincode:
                </strong>{" "}
                {displayValue(student.pincode)}
            </Typography>


            {/* ============================= */}
            {/* SIGNATURES */}
            {/* ============================= */}

            <Box
                sx={{
                    display: "flex",
                    justifyContent:
                        "space-between",
                    mt: 8
                }}
            >

                <Box
                    sx={{
                        width: "40%",
                        textAlign: "center"
                    }}
                >

                    <Divider
                        sx={{
                            mb: 1,
                            borderColor: "#000"
                        }}
                    />

                    <Typography>
                        Parent / Guardian Signature
                    </Typography>

                </Box>


                <Box
                    sx={{
                        width: "40%",
                        textAlign: "center"
                    }}
                >

                    <Divider
                        sx={{
                            mb: 1,
                            borderColor: "#000"
                        }}
                    />

                    <Typography>
                        Principal / Authorized Signature
                    </Typography>

                </Box>

            </Box>

        </Box>

    );

}

export default AdmissionPrint;