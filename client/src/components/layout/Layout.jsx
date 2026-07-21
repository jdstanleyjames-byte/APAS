import { Box, Toolbar } from "@mui/material";
import { Outlet } from "react-router-dom";

import Header from "./Header";
import Sidebar from "./Sidebar";

function Layout() {
    return (
        <Box sx={{ display: "flex" }}>

            <Header />

            <Sidebar />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    backgroundColor: "#F5F7FA",
                    minHeight: "100vh",
                    p: 3,
                }}
            >
                <Toolbar />

                <Outlet />

            </Box>

        </Box>
    );
}

export default Layout;