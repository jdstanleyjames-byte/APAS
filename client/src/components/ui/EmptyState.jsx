import { Box, Typography } from "@mui/material";
export default function EmptyState({ title="No records found", description="Adjust filters or create the first record.", action }) { return <Box sx={{py:6,textAlign:"center"}}><Typography variant="h6">{title}</Typography><Typography color="text.secondary">{description}</Typography>{action&&<Box sx={{mt:2}}>{action}</Box>}</Box>; }
