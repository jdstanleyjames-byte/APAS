import { Box, Button } from "@mui/material";
export default function FilterBar({ children,onReset }){return <Box sx={{display:"flex",gap:2,alignItems:"center",flexWrap:"wrap",mb:2}}>{children}{onReset&&<Button onClick={onReset}>Reset filters</Button>}</Box>}
