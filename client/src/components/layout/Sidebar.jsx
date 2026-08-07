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
import CalendarViewWeekIcon from "@mui/icons-material/CalendarViewWeek";
import GroupIcon from "@mui/icons-material/Group";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { useAuth } from "../../auth/AuthContext";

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
        path: "/academics/teaching-assignments",
        permission: "teaching_assignment.read"
    },
    {
        text: "Timetable Builder",
        icon: <CalendarViewWeekIcon />,
        path: "/academics/timetable-builder",
        permission: "timetable.read"
    },
    {
        text: "Class Teachers",
        icon: <GroupIcon />,
        path: "/academics/class-teachers",
        permission: "class_teacher.read"
    },
    {
        text: "Substitutions",
        icon: <SwapHorizIcon />,
        path: "/academics/substitutions",
        permission: "substitution.read"
    },
    {
        text: "Dashboard",
        icon: <DashboardIcon />,
        path: "/"
    },
    {
        text: "Students",
        icon: <SchoolIcon />,
        path: "/students",
        permission: "student.read"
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
    const { user } = useAuth();
    const visibleItems = menuItems.filter((item) => !item.permission || user?.permissions?.includes(item.permission) || user?.roles?.includes("School Administrator"));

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

                {visibleItems.map((item) => (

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
