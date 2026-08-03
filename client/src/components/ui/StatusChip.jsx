import { Chip } from "@mui/material";
const colors={ACTIVE:"success",ARCHIVED:"default",DRAFT:"warning",CLOSED:"default",ON_LEAVE:"warning",RESIGNED:"default",RETIRED:"default",TEACHER:"primary",HOD:"secondary",PRINCIPAL:"secondary"};
export default function StatusChip({ value }) { return <Chip size="small" label={String(value||"").replaceAll("_"," ")} color={colors[value]||"default"} sx={{textTransform:"capitalize"}}/>; }
