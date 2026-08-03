import {
    AppBar,
    Toolbar,
    Typography,
    Avatar,
    Chip, Menu, MenuItem, IconButton
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { useSchool } from "../../school/SchoolContext";

import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";

function Header() {
    const [anchorEl, setAnchorEl] = useState(null);
    const { user, logout } = useAuth();
    const { school } = useSchool();
    const navigate = useNavigate();
    const handleLogout = async () => { setAnchorEl(null); await logout(); navigate("/login", { replace:true }); };

    return (

        <AppBar
            position="fixed"
            elevation={1}
            sx={{
                zIndex: (theme) => theme.zIndex.drawer + 1
            }}
        >

            <Toolbar>

                <Typography
                    variant="h6"
                    sx={{
                        fontWeight: "bold",
                        flexGrow: 1
                    }}
                >
                    {school?.school_name ? `APAS | ${school.school_name}` : "APAS"}
                </Typography>

                <Chip
                    label="AY 2026-2027"
                    color="secondary"
                    sx={{ mr: 2 }}
                />

                <NotificationsNoneIcon
                    sx={{
                        mr: 3,
                        cursor: "pointer"
                    }}
                />

                <Typography
                    sx={{
                        mr: 2
                    }}
                >
                    {user?.full_name || "User"}
                </Typography>

                <IconButton color="inherit" onClick={(event) => setAnchorEl(event.currentTarget)}><Avatar sx={{ bgcolor: "#0D47A1" }}>{(user?.full_name || "U").charAt(0).toUpperCase()}</Avatar></IconButton>
                <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                    <MenuItem disabled>{user?.roles?.join(", ") || "Signed in"}</MenuItem>
                    <MenuItem onClick={handleLogout}>Logout</MenuItem>
                </Menu>

            </Toolbar>

        </AppBar>

    );

}

export default Header;
