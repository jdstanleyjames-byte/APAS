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

import { Link, useLocation } from "react-router-dom";

import DashboardIcon from "@mui/icons-material/Dashboard";
import SchoolIcon from "@mui/icons-material/School";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import AssessmentIcon from "@mui/icons-material/Assessment";
import SettingsIcon from "@mui/icons-material/Settings";
import PeopleIcon from "@mui/icons-material/People";
import MenuBookIcon from "@mui/icons-material/MenuBook";

const drawerWidth = 250;

const menuItems = [
    {
        text: "Administration",
        icon: <PeopleIcon />,
        path: "/administration/staff"
    },
    {
        text: "Teaching Assignments",
        icon: <MenuBookIcon />,
        path: "/academics/teaching-assignments"
    },
    {
        text: "Dashboard",
        icon: <DashboardIcon />,
        path: "/"
    },
    {
        text: "Students",
        icon: <SchoolIcon />,
        path: "/students"
    },
    {
        text: "Admissions",
        icon: <PersonAddAlt1Icon />,
        path: "/admissions"
    },
    {
        text: "Reports",
        icon: <AssessmentIcon />,
        path: "/reports"
    },
    {
        text: "Settings",
        icon: <SettingsIcon />,
        path: "/settings"
    }
];

function Sidebar() {
    const location = useLocation();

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
    component={Link}
    to={item.path}
    selected={location.pathname === item.path}
    sx={{
        borderRadius: 2,
        mb: 1,

        "&.Mui-selected": {
            backgroundColor: "#1976D2",
            color: "#fff",

            "& .MuiListItemIcon-root": {
                color: "#fff"
            }
        },

        "&:hover": {
            backgroundColor: "#E3F2FD"
        }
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
