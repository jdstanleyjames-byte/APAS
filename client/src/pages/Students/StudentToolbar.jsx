import { Clear, Search } from "@mui/icons-material";
import { Box, IconButton, InputAdornment, TextField, Typography } from "@mui/material";

function StudentToolbar({ query, onQueryChange, resultCount, totalCount }) {
    const isSearching = Boolean(query.trim());

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: { xs: "stretch", sm: "center" },
                flexDirection: { xs: "column", sm: "row" },
                gap: 2,
                mb: 2,
            }}
        >
            <TextField
                fullWidth
                value={query}
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search by admission number, student, class, section or gender"
                inputProps={{ "aria-label": "Search students" }}
                InputProps={{
                    startAdornment: (
                        <InputAdornment position="start">
                            <Search color="action" />
                        </InputAdornment>
                    ),
                    endAdornment: isSearching ? (
                        <InputAdornment position="end">
                            <IconButton
                                aria-label="Clear student search"
                                edge="end"
                                onClick={() => onQueryChange("")}
                            >
                                <Clear />
                            </IconButton>
                        </InputAdornment>
                    ) : null,
                }}
            />

            <Typography
                color="text.secondary"
                variant="body2"
                sx={{ whiteSpace: "nowrap", textAlign: { xs: "left", sm: "right" } }}
            >
                {isSearching ? `${resultCount} result${resultCount === 1 ? "" : "s"}` : `${totalCount} student${totalCount === 1 ? "" : "s"}`}
            </Typography>
        </Box>
    );
}

export default StudentToolbar;
