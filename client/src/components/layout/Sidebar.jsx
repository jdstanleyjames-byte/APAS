import {
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Toolbar,
    Typography,
    Box,
    Divider
} from "@mui/material";

import DashboardIcon from "@mui/icons-material/Dashboard";
import SchoolIcon from "@mui/icons-material/School";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import AssessmentIcon from "@mui/icons-material/Assessment";
import SettingsIcon from "@mui/icons-material/Settings";

const drawerWidth = 250;

const menuItems = [
    {
        text: "Dashboard",
        icon: <DashboardIcon />,
        active: true
    },
    {
        text: "Students",
        icon: <SchoolIcon />
    },
    {
        text: "Admissions",
        icon: <PersonAddAlt1Icon />
    },
    {
        text: "Reports",
        icon: <AssessmentIcon />
    },
    {
        text: "Settings",
        icon: <SettingsIcon />
    }
];

function Sidebar() {

    return (

        <Drawer
            variant="permanent"
            sx={{
                width: drawerWidth,
                flexShrink: 0,

                "& .MuiDrawer-paper": {
                    width: drawerWidth,
                    boxSizing: "border-box",
                    borderRight: "1px solid #E5E7EB"
                }
            }}
        >

            <Toolbar />

            <Box
                sx={{
                    textAlign: "center",
                    py: 3
                }}
            >

                {/* Replace this later with SJPS Logo */}

                <Typography variant="h3">
                    🏫
                </Typography>

                <Typography
                    variant="h5"
                    fontWeight="bold"
                    mt={1}
                >
                    APAS
                </Typography>

                <Typography
                    variant="body2"
                    color="text.secondary"
                >
                    Academic ERP
                </Typography>

            </Box>

            <Divider />

            <List sx={{ px: 1.5, mt: 2 }}>

                {menuItems.map((item) => (

                    <ListItemButton
                        key={item.text}
                        selected={item.active}
                        sx={{
                            borderRadius: 2,
                            mb: 1
                        }}
                    >

                        <ListItemIcon>

                            {item.icon}

                        </ListItemIcon>

                        <ListItemText
                            primary={item.text}
                        />

                    </ListItemButton>

                ))}

            </List>

            <Box sx={{ flexGrow: 1 }} />

            <Divider />

            <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                    textAlign: "center",
                    py: 2
                }}
            >
                Version 1.0.0
            </Typography>

        </Drawer>

    );

}

export default Sidebar;