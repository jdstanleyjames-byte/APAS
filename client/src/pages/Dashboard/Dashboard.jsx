import { useEffect, useState } from "react";
import {
    Box,
    Grid,
    Typography
} from "@mui/material";

import StatCard from "../../components/common/StatCard";
import { getDashboardSummary } from "../../services/dashboard.service";

function Dashboard() {

    const [summary, setSummary] = useState({
        totalStudents: 0,
        totalAdmissions: 0,
        totalGrades: 0,
        totalSections: 0,
    });

    useEffect(() => {

        loadDashboard();

    }, []);

    const loadDashboard = async () => {
    try {

        const response = await getDashboardSummary();

        console.log("Dashboard Response:", response);
        console.log("Dashboard Data:", response.data);

        setSummary(response.data);

    } catch (error) {

        console.error("Dashboard Error:", error);

    }
};
    return (

        <Box>

            <Typography
                variant="h4"
                fontWeight="bold"
                gutterBottom
            >
                Welcome Back 👋
            </Typography>

            <Typography
                color="text.secondary"
                mb={4}
            >
                St. Joseph Public School CBSE, Omalur
            </Typography>

            <Grid container spacing={3}>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="Students"
                        value={summary.totalStudents}
                        icon="🎓"
                    />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="Admissions"
                        value={summary.totalAdmissions}
                        icon="📝"
                    />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="Grades"
                        value={summary.totalGrades}
                        icon="🏫"
                    />
                </Grid>

                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard
                        title="Sections"
                        value={summary.totalSections}
                        icon="🏛️"
                    />
                </Grid>

            </Grid>

        </Box>

    );

}

const loadDashboard = async () => {
    try {
        const response = await getDashboardSummary();

        console.log(response);

        setSummary(response.data);

    } catch (err) {
        console.log(err);
    }
};

export default Dashboard;