import {
    Button,
    Stack
} from "@mui/material";


export const getStudentColumns = ({
    onView,
    onEdit,
    onPrint,
    onLifecycle
}) => [

    // =========================================================
    // ADMISSION NUMBER
    // =========================================================

    {
        field: "admission_number",
        headerName: "Admission No",
        flex: 1,
    },


    // =========================================================
    // STUDENT NAME
    // =========================================================

    {
        field: "student_name",
        headerName: "Student Name",
        flex: 2,
    },


    // =========================================================
    // GENDER
    // =========================================================

    {
        field: "gender",
        headerName: "Gender",
        flex: 1,
    },


    // =========================================================
    // GRADE
    // =========================================================

    {
        field: "grade_name",
        headerName: "Grade",
        flex: 1,
    },


    // =========================================================
    // SECTION
    // =========================================================

    {
        field: "section_name",
        headerName: "Section",
        flex: 1,
    },


    // =========================================================
    // STATUS
    // =========================================================

    {
        field: "student_status",
        headerName: "Status",
        flex: 1,
    },


    // =========================================================
    // ACTIONS
    // =========================================================

    {
        field: "actions",
        headerName: "Actions",
        flex: 2.5,
        sortable: false,
        filterable: false,

        renderCell: (params) => (

            <Stack
                direction="row"
                spacing={1}
                sx={{
                    alignItems: "center",
                    height: "100%",
                }}
            >

                {/* VIEW */}

                <Button
                    size="small"
                    variant="outlined"
                    onClick={() =>
                        onView(params.row)
                    }
                >
                    View
                </Button>


                {/* EDIT */}

                <Button
                    size="small"
                    variant="contained"
                    color="warning"
                    onClick={() =>
                        onEdit(params.row)
                    }
                >
                    Edit
                </Button>


                {/* PRINT */}

                <Button
                    size="small"
                    variant="contained"
                    onClick={() =>
                        onPrint(params.row)
                    }
                >
                    Print
                </Button>

                <Button
                    size="small"
                    variant="outlined"
                    color="secondary"
                    onClick={() =>
                        onLifecycle(params.row)
                    }
                >
                    History
                </Button>

            </Stack>

        ),
    },

];
