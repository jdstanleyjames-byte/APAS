import { Box, Toolbar } from "@mui/material";

import Header from "./Header";
import Sidebar from "./Sidebar";

function Layout({ children }) {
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
                    p: 3
                }}
            >
                <Toolbar />

                {children}

            </Box>

        </Box>
    );
}

export default Layout;