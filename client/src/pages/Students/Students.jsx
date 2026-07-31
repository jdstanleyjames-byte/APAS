import { useEffect, useMemo, useState } from "react";

import {
    Box,
    Typography,
    Button
} from "@mui/material";

import axios from "axios";

import StudentTable from "./StudentTable";
import StudentToolbar from "./StudentToolbar";
import { printAdmissionForm } from "../../components/students/printAdmissionForm";
import StudentLifecycleDialog from "../../components/students/StudentLifecycleDialog";

import AdmissionDialog
    from "../../components/admissions/AdmissionDialog";

import StudentDetailsDialog
    from "../../components/students/StudentDetailsDialog";

import EditStudentDialog
    from "../../components/students/EditStudentDialog";


function Students() {

    // =========================================================
    // STUDENTS
    // =========================================================

    const [students, setStudents] =
        useState([]);

    const [searchQuery, setSearchQuery] =
        useState("");

    const filteredStudents = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        if (!query) return students;

        return students.filter((student) => [
            student.admission_number,
            student.student_name,
            student.gender,
            student.academic_year,
            student.board_name,
            student.grade_name,
            student.section_name,
            student.roll_number,
            student.student_status,
        ].some((value) => String(value || "").toLowerCase().includes(query)));
    }, [searchQuery, students]);


    // =========================================================
    // ADMISSION DIALOG
    // =========================================================

    const [openAdmission, setOpenAdmission] =
        useState(false);


    // =========================================================
    // SELECTED STUDENT
    // =========================================================

    const [selectedStudent, setSelectedStudent] =
        useState(null);

    const [openLifecycle, setOpenLifecycle] =
        useState(false);


    // =========================================================
    // STUDENT DETAILS DIALOG
    // =========================================================

    const [openStudentDetails, setOpenStudentDetails] =
        useState(false);


    // =========================================================
    // EDIT STUDENT DIALOG
    // =========================================================

    const [openEditStudent, setOpenEditStudent] =
        useState(false);


    // =========================================================
    // LOAD STUDENTS
    // =========================================================

    const loadStudents = async () => {

        try {

            const response =
                await axios.get(
                    "http://localhost:3000/api/students"
                );


            setStudents(
                response?.data?.data || []
            );


        } catch (err) {

            console.error(
                "Load Students Error:",
                err
            );

        }

    };


    // =========================================================
    // INITIAL LOAD
    // =========================================================

    useEffect(() => {

        loadStudents();

    }, []);


    // =========================================================
    // HANDLE ADMISSION SUCCESS
    // =========================================================

    const handleAdmissionSuccess = async () => {

        await loadStudents();

        setOpenAdmission(false);

    };


    // =========================================================
    // HANDLE VIEW STUDENT
    // =========================================================

    const handleViewStudent = async (student) => {

        try {

            console.log(
                "Selected Student:",
                student
            );


            const response =
                await axios.get(
                    `http://localhost:3000/api/students/${student.student_id}`
                );


            console.log(
                "Full Student Details:",
                response.data
            );


            setSelectedStudent(
                response.data.data
            );


            setOpenStudentDetails(
                true
            );


        } catch (err) {

            console.error(
                "View Student Error:",
                err
            );

        }

    };


    // =========================================================
    // HANDLE CLOSE STUDENT DETAILS
    // =========================================================

    const handleCloseStudentDetails = () => {

        setOpenStudentDetails(false);

        setSelectedStudent(null);

    };


    // =========================================================
    // HANDLE EDIT STUDENT
    // =========================================================

    const handleEditStudent = async (student) => {

        try {

            console.log(
                "Edit Student:",
                student
            );


            const response =
                await axios.get(
                    `http://localhost:3000/api/students/${student.student_id}`
                );


            console.log(
                "Full Student Details For Edit:",
                response.data
            );


            setSelectedStudent(
                response.data.data
            );


            setOpenEditStudent(
                true
            );


        } catch (err) {

            console.error(
                "Edit Student Error:",
                err
            );

        }

    };

    // =========================================================
// HANDLE SAVE EDITED STUDENT
// =========================================================

const handleSaveEditedStudent = async (student) => {

    try {

        console.log(
            "Saving Edited Student:",
            student
        );

        const response = await axios.put(
            `http://localhost:3000/api/students/${student.student_id}`,
            student
        );

        console.log(
            "Student Update Response:",
            response.data
        );

        // Refresh student table
        await loadStudents();

        // Close edit dialog
        setOpenEditStudent(false);

        // Clear selected student
        setSelectedStudent(null);

        alert(
            "Student details updated successfully."
        );

    } catch (err) {

        console.error(
            "Save Edited Student Error:",
            err
        );

        alert(
            err.response?.data?.message ||
            "Failed to update student details."
        );

    }

};

    // =========================================================
    // HANDLE CLOSE EDIT STUDENT
    // =========================================================

    const handleCloseEditStudent = () => {

        setOpenEditStudent(false);

        setSelectedStudent(null);

    };


    const handleSaveStudent = async (updatedStudent) => {
    try {
        console.log("Saving Student:", updatedStudent);

        await axios.put(
            `http://localhost:3000/api/students/${updatedStudent.student_id}`,
            updatedStudent
        );

        alert("Student updated successfully.");

        await loadStudents();

        setOpenEditStudent(false);
        setSelectedStudent(null);

    } catch (err) {
        console.error(
            "Update Student Error:",
            err
        );

        alert(
            err.response?.data?.message ||
            "Failed to update student."
        );
    }
};

    // =========================================================
    // HANDLE PRINT STUDENT
    // =========================================================

    const handlePrintStudent = (student) => {

        printAdmissionForm(student.student_id).catch((error) => {
            console.error("Print student error:", error);
            alert(error.message || "Unable to prepare the admission form.");
        });

        if (window.__APAS_LEGACY_PRINT__) {
        console.log(
            "Print Student:",
            student
        );


        // =====================================================
        // OPEN PRINT WINDOW
        // =====================================================

        const printWindow =
            window.open(
                "",
                "_blank"
            );


        if (!printWindow) {

            alert(
                "Please allow pop-ups for this website."
            );

            return;

        }


        // =====================================================
        // SAFE DISPLAY HELPER
        // =====================================================

        const value = (field) => {

            if (
                field === null ||
                field === undefined ||
                String(field).trim() === ""
            ) {

                return "-";

            }

            return field;

        };


        // =====================================================
        // FORMAT DATE
        // =====================================================

        const formatDate = (date) => {

            if (!date) {

                return "-";

            }


            try {

                return new Date(date)
                    .toLocaleDateString(
                        "en-IN",
                        {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric"
                        }
                    );


            } catch {

                return date;

            }

        };


        // =====================================================
        // PRINTABLE HTML
        // =====================================================

        printWindow.document.write(`

            <!DOCTYPE html>

            <html>

            <head>

                <meta charset="UTF-8" />

                <title>
                    Student Admission Form -
                    ${value(student.admission_number)}
                </title>


                <style>

                    @page {

                        size: A4;

                        margin: 12mm;

                    }


                    * {

                        box-sizing: border-box;

                    }


                    body {

                        font-family:
                            Arial,
                            Helvetica,
                            sans-serif;

                        color: #111;

                        margin: 0;

                        background: white;

                        font-size: 12px;

                        line-height: 1.4;

                    }


                    .page {

                        width: 100%;

                        max-width: 210mm;

                        margin: 0 auto;

                    }


                    .school-header {

                        text-align: center;

                        border-bottom:
                            2px solid #111;

                        padding-bottom: 10px;

                        margin-bottom: 12px;

                    }


                    .school-name {

                        font-size: 23px;

                        font-weight: 700;

                        letter-spacing: 0.5px;

                        margin-bottom: 3px;

                    }


                    .school-affiliation {

                        font-size: 12px;

                        font-weight: 600;

                        margin-bottom: 3px;

                    }


                    .school-address {

                        font-size: 11px;

                    }


                    .document-title {

                        text-align: center;

                        font-size: 17px;

                        font-weight: 700;

                        letter-spacing: 1px;

                        border: 1px solid #111;

                        padding: 7px;

                        margin-bottom: 12px;

                    }


                    .admission-highlight {

                        display: flex;

                        justify-content:
                            space-between;

                        align-items:
                            center;

                        border: 1px solid #111;

                        padding: 8px 10px;

                        margin-bottom: 12px;

                        background: #f5f5f5;

                    }


                    .admission-number {

                        font-size: 14px;

                        font-weight: 700;

                    }


                    .status {

                        font-weight: 700;

                    }


                    .section-title {

                        font-size: 13px;

                        font-weight: 700;

                        background: #eeeeee;

                        border: 1px solid #111;

                        padding: 5px 8px;

                        margin-top: 10px;

                        text-transform: uppercase;

                    }


                    table {

                        width: 100%;

                        border-collapse: collapse;

                        margin-bottom: 8px;

                    }


                    td {

                        border: 1px solid #555;

                        padding: 6px 7px;

                        vertical-align: top;

                    }


                    .label {

                        font-weight: 700;

                        width: 24%;

                        background: #fafafa;

                    }


                    .student-photo {

                        width: 35mm;

                        height: 42mm;

                        border: 1px solid #111;

                        display: flex;

                        align-items: center;

                        justify-content: center;

                        text-align: center;

                        font-size: 10px;

                        color: #555;

                        margin-left: auto;

                        margin-bottom: 8px;

                    }


                    .photo-image {

                        width: 100%;

                        height: 100%;

                        object-fit: cover;

                    }


                    .address-box {

                        min-height: 35px;

                    }


                    .signature-area {

                        display: flex;

                        justify-content:
                            space-between;

                        margin-top: 55px;

                        page-break-inside:
                            avoid;

                    }


                    .signature-box {

                        width: 38%;

                        text-align: center;

                    }


                    .signature-line {

                        border-top:
                            1px solid #111;

                        margin-bottom: 6px;

                        height: 1px;

                    }


                    .signature-label {

                        font-weight: 600;

                        font-size: 11px;

                    }


                    .signature-date {

                        margin-top: 18px;

                        font-size: 11px;

                    }


                    .footer {

                        margin-top: 25px;

                        padding-top: 7px;

                        border-top:
                            1px solid #999;

                        text-align: center;

                        font-size: 9px;

                        color: #555;

                    }


                    @media print {

                        body {

                            -webkit-print-color-adjust:
                                exact;

                            print-color-adjust:
                                exact;

                        }


                        .section-title,
                        .admission-highlight {

                            -webkit-print-color-adjust:
                                exact;

                            print-color-adjust:
                                exact;

                        }

                    }

                </style>

            </head>


            <body>


                <div class="page">


                    <!-- SCHOOL HEADER -->

                    <div class="school-header">

                        <div class="school-name">

                            ST. JOSEPH PUBLIC SCHOOL

                        </div>


                        <div class="school-affiliation">

                            (Affiliated to CBSE, New Delhi —
                            Affiliation No. 1931722)

                        </div>


                        <div class="school-address">

                            Salem–Bengaluru Highway,
                            Omalur, Salem District

                        </div>

                    </div>


                    <!-- TITLE -->

                    <div class="document-title">

                        STUDENT ADMISSION FORM

                    </div>


                    <!-- ADMISSION HIGHLIGHT -->

                    <div class="admission-highlight">

                        <div>

                            <span>
                                Admission Number:
                            </span>

                            <span class="admission-number">

                                ${value(
                                    student.admission_number
                                )}

                            </span>

                        </div>


                        <div>

                            Status:

                            <span class="status">

                                ${value(
                                    student.student_status ||
                                    "ACTIVE"
                                )}

                            </span>

                        </div>

                    </div>


                    <!-- ADMISSION DETAILS -->

                    <div class="section-title">

                        Admission Details

                    </div>


                    <table>

                        <tr>

                            <td class="label">
                                Admission Number
                            </td>

                            <td>
                                ${value(
                                    student.admission_number
                                )}
                            </td>

                            <td class="label">
                                Academic Year
                            </td>

                            <td>
                                ${value(
                                    student.academic_year
                                )}
                            </td>

                        </tr>


                        <tr>

                            <td class="label">
                                Board
                            </td>

                            <td>
                                ${value(
                                    student.board_name
                                )}
                            </td>

                            <td class="label">
                                Grade
                            </td>

                            <td>
                                ${value(
                                    student.grade_name
                                )}
                            </td>

                        </tr>


                        <tr>

                            <td class="label">
                                Section
                            </td>

                            <td>
                                ${value(
                                    student.section_name
                                )}
                            </td>

                            <td class="label">
                                Roll Number
                            </td>

                            <td>
                                ${value(
                                    student.roll_number
                                )}
                            </td>

                        </tr>

                    </table>


                    <!-- STUDENT INFORMATION -->

                    <div class="section-title">

                        Student Information

                    </div>


                    <table>

                        <tr>

                            <td class="label">
                                First Name
                            </td>

                            <td>
                                ${value(
                                    student.first_name
                                )}
                            </td>

                            <td class="label">
                                Middle Name
                            </td>

                            <td>
                                ${value(
                                    student.middle_name
                                )}
                            </td>

                        </tr>


                        <tr>

                            <td class="label">
                                Last Name
                            </td>

                            <td>
                                ${value(
                                    student.last_name
                                )}
                            </td>

                            <td class="label">
                                Date of Birth
                            </td>

                            <td>
                                ${formatDate(
                                    student.date_of_birth
                                )}
                            </td>

                        </tr>


                        <tr>

                            <td class="label">
                                Gender
                            </td>

                            <td>
                                ${value(
                                    student.gender
                                )}
                            </td>

                            <td class="label">
                                Blood Group
                            </td>

                            <td>
                                ${value(
                                    student.blood_group
                                )}
                            </td>

                        </tr>


                        <tr>

                            <td class="label">
                                UDISE Number
                            </td>

                            <td>
                                ${value(
                                    student.udise_number
                                )}
                            </td>

                            <td class="label">
                                EMIS Number
                            </td>

                            <td>
                                ${value(
                                    student.emis_number
                                )}
                            </td>

                        </tr>

                    </table>


                    <!-- PHOTO -->

                    <div class="student-photo">

                        ${
                            student.photo_url

                            ? `

                                <img
                                    src="${student.photo_url}"
                                    class="photo-image"
                                />

                              `

                            :

                              `

                                Student Photo

                              `
                        }

                    </div>


                    <!-- PARENT DETAILS -->

                    <div class="section-title">

                        Parent / Guardian Details

                    </div>


                    <table>

                        <tr>

                            <td class="label">
                                Father's Name
                            </td>

                            <td>
                                ${value(
                                    student.father_name
                                )}
                            </td>

                            <td class="label">
                                Father's Mobile
                            </td>

                            <td>
                                ${value(
                                    student.father_mobile ||
                                    student.parent_phone
                                )}
                            </td>

                        </tr>


                        <tr>

                            <td class="label">
                                Father's Occupation
                            </td>

                            <td>
                                ${value(
                                    student.father_occupation
                                )}
                            </td>

                            <td class="label">
                                Father's Email
                            </td>

                            <td>
                                ${value(
                                    student.father_email ||
                                    student.parent_email
                                )}
                            </td>

                        </tr>


                        <tr>

                            <td class="label">
                                Mother's Name
                            </td>

                            <td>
                                ${value(
                                    student.mother_name
                                )}
                            </td>

                            <td class="label">
                                Mother's Mobile
                            </td>

                            <td>
                                ${value(
                                    student.mother_mobile
                                )}
                            </td>

                        </tr>


                        <tr>

                            <td class="label">
                                Mother's Occupation
                            </td>

                            <td>
                                ${value(
                                    student.mother_occupation
                                )}
                            </td>

                            <td class="label">
                                Mother's Email
                            </td>

                            <td>
                                ${value(
                                    student.mother_email
                                )}
                            </td>

                        </tr>

                    </table>


                    <!-- ADDRESS -->

                    <div class="section-title">

                        Address Details

                    </div>


                    <table>

                        <tr>

                            <td class="label">
                                Residential Address
                            </td>

                            <td
                                colspan="3"
                                class="address-box"
                            >

                                ${value(
                                    student.address ||
                                    student.residential_address
                                )}

                            </td>

                        </tr>


                        <tr>

                            <td class="label">
                                City / Town
                            </td>

                            <td>
                                ${value(
                                    student.city
                                )}
                            </td>

                            <td class="label">
                                District
                            </td>

                            <td>
                                ${value(
                                    student.district
                                )}
                            </td>

                        </tr>


                        <tr>

                            <td class="label">
                                Pincode
                            </td>

                            <td>
                                ${value(
                                    student.pincode
                                )}
                            </td>

                            <td class="label">
                                Date
                            </td>

                            <td>

                                ${new Date()
                                    .toLocaleDateString(
                                        "en-IN"
                                    )}

                            </td>

                        </tr>

                    </table>


                    <!-- SIGNATURES -->

                    <div class="signature-area">


                        <div class="signature-box">

                            <div
                                class="signature-line"
                            ></div>

                            <div
                                class="signature-label"
                            >

                                Parent / Guardian Signature

                            </div>


                            <div
                                class="signature-date"
                            >

                                Date: __________________

                            </div>

                        </div>


                        <div class="signature-box">

                            <div
                                class="signature-line"
                            ></div>

                            <div
                                class="signature-label"
                            >

                                Principal / Authorized Signature

                            </div>


                            <div
                                class="signature-date"
                            >

                                Date: __________________

                            </div>

                        </div>


                    </div>


                    <!-- SCHOOL SEAL -->

                    <div
                        style="
                            text-align:center;
                            margin-top:25px;
                            font-size:10px;
                            color:#555;
                        "
                    >

                        School Seal / Stamp

                    </div>


                    <!-- FOOTER -->

                    <div class="footer">

                        ST. JOSEPH PUBLIC SCHOOL |
                        Student Admission Record |
                        Admission No:
                        ${value(
                            student.admission_number
                        )}

                    </div>


                </div>


            </body>

            </html>

        `);


        // =====================================================
        // FINISH DOCUMENT
        // =====================================================

        printWindow.document.close();


        // =====================================================
        // WAIT FOR PAGE TO LOAD
        // =====================================================

        printWindow.onload = () => {

            printWindow.focus();

            printWindow.print();

        };

        }

    };

    const handleOpenLifecycle = (student) => {
        setSelectedStudent(student);
        setOpenLifecycle(true);
    };

    const handleCloseLifecycle = () => {
        setOpenLifecycle(false);
        setSelectedStudent(null);
    };


    // =========================================================
    // RENDER
    // =========================================================

    return (

        <Box>

            {/* ================================================= */}
            {/* PAGE HEADER */}
            {/* ================================================= */}

            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 3,
                }}
            >

                <Typography
                    variant="h4"
                    fontWeight="bold"
                >
                    Students
                </Typography>


            </Box>

            <StudentToolbar
                query={searchQuery}
                onQueryChange={setSearchQuery}
                resultCount={filteredStudents.length}
                totalCount={students.length}
            />


            {/* ================================================= */}
            {/* STUDENT TABLE */}
            {/* ================================================= */}

            <StudentTable

                rows={
                    filteredStudents
                }

                onView={
                    handleViewStudent
                }

                onEdit={
                    handleEditStudent
                }

                onPrint={
                    handlePrintStudent
                }

                onLifecycle={
                    handleOpenLifecycle
                }

            />


            {/* ================================================= */}
            {/* NEW ADMISSION DIALOG */}
            {/* ================================================= */}

            <AdmissionDialog

                open={
                    openAdmission
                }

                onClose={() =>
                    setOpenAdmission(false)
                }

                onSuccess={
                    handleAdmissionSuccess
                }

            />


            {/* ================================================= */}
            {/* STUDENT DETAILS DIALOG */}
            {/* ================================================= */}

            <StudentDetailsDialog

                open={
                    openStudentDetails
                }

                student={
                    selectedStudent
                }

                onClose={
                    handleCloseStudentDetails
                }

                onPrint={
                    handlePrintStudent
                }

            />


            {/* ================================================= */}
            {/* EDIT STUDENT DIALOG */}
            {/* ================================================= */}

            <EditStudentDialog

                open={
                    openEditStudent
                }

                student={
                    selectedStudent
                }

                onClose={
                    handleCloseEditStudent
                }

                onSave={
                    handleSaveEditedStudent
                }

            />

            <StudentLifecycleDialog
                open={openLifecycle}
                student={selectedStudent}
                onClose={handleCloseLifecycle}
                onSuccess={loadStudents}
            />

        </Box>

    );

}


export default Students;
