import {
    Card,
    CardContent,
    Typography,
    Box
} from "@mui/material";

function StatCard({

    title,
    value,
    icon

}) {

    return (

        <Card
            elevation={3}
            sx={{
                borderRadius: 3
            }}
        >

            <CardContent>

                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
            }}
                >

                    <Box>

                        <Typography
                            color="text.secondary"
                            gutterBottom
                        >
                            {title}
                        </Typography>

                        <Typography
                            variant="h4"
                            fontWeight="bold"
                        >
                            {value}
                        </Typography>

                    </Box>

                    <Typography
                        fontSize={40}
                    >
                        {icon}
                    </Typography>

                </Box>

            </CardContent>

        </Card>

    );

}

export default StatCard;