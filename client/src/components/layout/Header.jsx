import {
    AppBar,
    Toolbar,
    Typography,
    Box,
    Avatar,
    Chip
} from "@mui/material";

import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";

function Header() {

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
                    APAS | St. Joseph Public School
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
                    Stan
                </Typography>

                <Avatar sx={{ bgcolor: "#0D47A1" }}>
                    S
                </Avatar>

            </Toolbar>

        </AppBar>

    );

}

export default Header;