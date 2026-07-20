import {
    Box,
    Grid,
    Typography
} from "@mui/material";

import StatCard from "../../components/common/StatCard";

function Dashboard() {

    return (

        <Box>

            <Typography
                variant="h4"
                fontWeight="bold"
                gutterBottom
            >
                Welcome Back, Stan 👋
            </Typography>

            <Typography
                color="text.secondary"
                mb={4}
            >
                Academic Performance & Administration System
            </Typography>

            <Grid container spacing={3}>

                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Students"
                        value="1,254"
                        icon="🎓"
                    />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Admissions"
                        value="24"
                        icon="📝"
                    />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Teachers"
                        value="68"
                        icon="👩‍🏫"
                    />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Classes"
                        value="18"
                        icon="🏫"
                    />
                </Grid>

            </Grid>

        </Box>

    );

}

export default Dashboard;