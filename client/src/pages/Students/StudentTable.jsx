import { DataGrid } from "@mui/x-data-grid";
import { Paper } from "@mui/material";

import { getStudentColumns } from "./student.columns";


function StudentTable({
    rows,
    onView,
    onEdit,
    onPrint,
    onLifecycle
}) {

    const columns =
        getStudentColumns({
            onView,
            onEdit,
            onPrint,
            onLifecycle
        });


    return (

        <Paper
            sx={{
                height: 600,
                width: "100%"
            }}
        >

            <DataGrid
                rows={rows}

                columns={columns}

                getRowId={(row) =>
                    row.student_id
                }

                pageSizeOptions={[
                    10,
                    25,
                    50
                ]}

                initialState={{
                    pagination: {
                        paginationModel: {
                            pageSize: 10,
                        },
                    },
                }}

            />

        </Paper>

    );

}


export default StudentTable;
