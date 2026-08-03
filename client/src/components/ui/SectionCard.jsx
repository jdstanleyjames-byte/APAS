import { Paper, Typography } from "@mui/material";
export default function SectionCard({ title, helperText, children, sx }) { return <Paper variant="outlined" sx={{p:{xs:2,md:3},mb:3,...sx}}>{title&&<Typography variant="h6" sx={{mb:helperText ? .5 : 2}}>{title}</Typography>}{helperText&&<Typography variant="body2" color="text.secondary" sx={{mb:2}}>{helperText}</Typography>}{children}</Paper>; }
