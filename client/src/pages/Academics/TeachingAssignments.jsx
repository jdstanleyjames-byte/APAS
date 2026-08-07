import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import { Alert, Box, Button, Chip, FormControl, Grid, InputLabel, MenuItem, Select, Stack, Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography } from "@mui/material";
import { useAuth } from "../../auth/AuthContext";
import PageHeader from "../../components/ui/PageHeader";
import SectionCard from "../../components/ui/SectionCard";
import FilterBar from "../../components/ui/FilterBar";
import StatusChip from "../../components/ui/StatusChip";
import EmptyState from "../../components/ui/EmptyState";
import LoadingState from "../../components/ui/LoadingState";

const API = "http://localhost:3000/api";
const blankGroup = () => ({ subject_id: "", class_ids: [], section_ids: [], section_class_ids: {} });
const initialBuilder = () => ({ academic_year_id: "", staff_id: "", assignment_groups: [blankGroup()] });
const initialFilters = { search: "", academic_year_id: "", staff_id: "", subject_id: "", class_id: "", section_id: "", status: "" };
const allowed = (user, permission) => user?.permissions?.includes(permission) || user?.roles?.includes("School Administrator");
const normalizeIds = (value) => [...new Set((Array.isArray(value) ? value : String(value || "").split(",")).map(Number).filter(Number.isInteger))];

export default function TeachingAssignments() {
    const { user } = useAuth();
    const canManage = allowed(user, "teaching_assignment.manage");
    const [rows, setRows] = useState([]); const [years, setYears] = useState([]); const [staff, setStaff] = useState([]); const [subjects, setSubjects] = useState([]); const [classes, setClasses] = useState([]); const [sections, setSections] = useState([]);
    const [builder, setBuilder] = useState(initialBuilder); const [bulkEditing, setBulkEditing] = useState(false); const [filters, setFilters] = useState(initialFilters);
    const [error, setError] = useState(""); const [success, setSuccess] = useState(""); const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false);
    const activeStaff = useMemo(() => staff.filter((item) => item.employment_status === "ACTIVE"), [staff]);
    const activeClasses = useMemo(() => classes.filter((item) => item.status === "ACTIVE"), [classes]);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const [assignments, academicYears, staffResponse, subjectResponse, classResponse, sectionResponse] = await Promise.all([
                axios.get(`${API}/teaching-assignments`, { params: filters }), axios.get(`${API}/academic-years`), axios.get(`${API}/staff`), axios.get(`${API}/subjects`, { params: { status: "ACTIVE" } }), axios.get(`${API}/structure/classes`, { params: { status: "ACTIVE" } }), axios.get(`${API}/structure/sections`, { params: { status: "ACTIVE" } })
            ]);
            setRows(assignments.data.data || []); setYears(academicYears.data.data?.rows || []); setStaff(staffResponse.data.data || []); setSubjects(subjectResponse.data.data || []); setClasses(classResponse.data.data || []); setSections(sectionResponse.data.data || []);
        } catch (requestError) { setError(requestError.response?.data?.message || "Unable to load teaching assignments."); }
        finally { setLoading(false); }
    }, [filters]);
    useEffect(() => { void load(); }, [load]);

    const reset = () => { setBuilder(initialBuilder()); setBulkEditing(false); setError(""); setSuccess(""); };
    const builderChange = (key, value) => setBuilder((current) => ({ ...current, [key]: value }));
    const updateGroup = (index, update) => setBuilder((current) => ({ ...current, assignment_groups: current.assignment_groups.map((group, groupIndex) => groupIndex === index ? { ...group, ...update } : group) }));
    const selectedSections = (group) => sections.filter((section) => section.status === "ACTIVE" && String(section.academic_year_id) === String(builder.academic_year_id) && group.class_ids.map(String).includes(String(section.class_id)));
    const displaySelection = (items, idKey, labelKey, placeholder) => (selected) => {
        const selectedIds = normalizeIds(selected);
        return selectedIds.length ? <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>{selectedIds.map((id) => <Chip key={id} size="small" label={items.find((item) => String(item[idKey]) === String(id))?.[labelKey] || id} />)}</Box> : <Typography color="text.secondary">{placeholder}</Typography>;
    };
    const groupSectionsChange = (index, value) => {
        const sectionIds = normalizeIds(value); const group = builder.assignment_groups[index]; const valid = selectedSections(group).filter((section) => sectionIds.includes(Number(section.section_id)));
        updateGroup(index, { section_ids: valid.map((section) => section.section_id), section_class_ids: Object.fromEntries(valid.map((section) => [section.section_id, section.class_id])) });
    };
    const changeClasses = (index, group, value) => {
        const classIds = normalizeIds(value);
        const validSections = selectedSections({ ...group, class_ids: classIds }).filter((section) => group.section_ids.map(Number).includes(Number(section.section_id)));
        updateGroup(index, { class_ids: classIds, section_ids: validSections.map((section) => section.section_id), section_class_ids: Object.fromEntries(validSections.map((section) => [section.section_id, section.class_id])) });
    };
    const saveAll = async () => {
        setError(""); setSuccess(""); setSaving(true);
        try {
            if (bulkEditing && !window.confirm("Save this assignment set? Removed active assignments will be archived and remain in history.")) return;
            const response = await axios({ method: bulkEditing ? "put" : "post", url: `${API}/teaching-assignments/bulk`, data: builder });
            setSuccess(response.data.message); reset(); await load();
        } catch (requestError) { setError(requestError.response?.data?.message || "Unable to save teaching assignments."); }
        finally { setSaving(false); }
    };
    const startBulkEdit = async (row) => {
        setError(""); setSuccess("");
        try {
            const response = await axios.get(`${API}/teaching-assignments`, { params: { academic_year_id: row.academic_year_id, staff_id: row.staff_id, status: "ACTIVE" } }); const grouped = new Map();
            (response.data.data || []).forEach((assignment) => {
                if (!grouped.has(String(assignment.subject_id))) grouped.set(String(assignment.subject_id), { subject_id: assignment.subject_id, class_ids: [], section_ids: [], section_class_ids: {} });
                const group = grouped.get(String(assignment.subject_id)); if (!group.class_ids.includes(assignment.class_id)) group.class_ids.push(assignment.class_id);
                if (assignment.section_id) { group.section_ids.push(assignment.section_id); group.section_class_ids[assignment.section_id] = assignment.class_id; }
            });
            const assignmentGroups = [...grouped.values()]; setBuilder({ academic_year_id: row.academic_year_id, staff_id: row.staff_id, assignment_groups: assignmentGroups.length ? assignmentGroups : [blankGroup()] }); setBulkEditing(true); window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (requestError) { setError(requestError.response?.data?.message || "Unable to load the assignment set for editing."); }
    };
    const archiveOrRestore = async (row) => { try { const response = await axios.post(`${API}/teaching-assignments/${row.assignment_id}/${row.status === "ACTIVE" ? "archive" : "restore"}`); setSuccess(response.data.message); await load(); } catch (requestError) { setError(requestError.response?.data?.message || "Unable to update teaching assignment."); } };
    const selectFilter = (label, key, items, idKey, labelKey) => <TextField fullWidth select label={label} value={filters[key]} onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))} sx={{ minWidth: 170 }}><MenuItem value="">All</MenuItem>{items.map((item) => <MenuItem key={item[idKey]} value={item[idKey]}>{item[labelKey]}</MenuItem>)}</TextField>;

    return <Box>
        <PageHeader title="Teaching Assignments" description="Create precise Teacher, Subject, Class, and optional Section eligibility records for the timetable." action={canManage ? <Button variant="contained" startIcon={<AddIcon />} onClick={reset}>New Bulk Assignment</Button> : null} />
        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}{success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>{success}</Alert>}
        {canManage && <SectionCard title={bulkEditing ? "Bulk Edit Teaching Assignments" : "Bulk Teaching Assignment Builder"} helperText="Create one or more precise Subject and Class assignments. Each selected Class creates an individual timetable eligibility record for this teacher.">
            <Grid container spacing={2.25}>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}><TextField fullWidth required select label="Academic Year" value={builder.academic_year_id} onChange={(event) => builderChange("academic_year_id", event.target.value)} disabled={bulkEditing}><MenuItem value="">Select Academic Year</MenuItem>{years.map((year) => <MenuItem key={year.academic_year_id} value={year.academic_year_id}>{year.academic_year}</MenuItem>)}</TextField></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 4 }}><TextField fullWidth required select label="Teacher" value={builder.staff_id} onChange={(event) => builderChange("staff_id", event.target.value)} disabled={bulkEditing}><MenuItem value="">Select Teacher</MenuItem>{activeStaff.map((teacher) => <MenuItem key={teacher.staff_id} value={teacher.staff_id}>{teacher.first_name} {teacher.last_name}</MenuItem>)}</TextField></Grid>
                <Grid size={{ xs: 12 }}><Alert severity="info">A class-wide assignment applies to every Section of that Class. Select specific Sections only when eligibility must be limited to those Sections.</Alert></Grid>
                {builder.assignment_groups.map((group, index) => <Grid key={index} size={{ xs: 12 }}><Box sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1.5, p: { xs: 1.5, sm: 2 } }}><Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}><Typography fontWeight={700}>Subject assignment {index + 1}</Typography><Button color="error" size="small" startIcon={<DeleteOutlineIcon />} disabled={builder.assignment_groups.length === 1} onClick={() => setBuilder((current) => ({ ...current, assignment_groups: current.assignment_groups.filter((_, groupIndex) => groupIndex !== index) }))}>Remove row</Button></Stack><Grid container spacing={2}>
                    <Grid size={{ xs: 12, md: 4 }}><TextField fullWidth required select label="Subject" value={group.subject_id} onChange={(event) => updateGroup(index, { subject_id: event.target.value })}><MenuItem value="">Select subject</MenuItem>{subjects.map((subject) => <MenuItem key={subject.subject_id} value={subject.subject_id}>{subject.subject_name}</MenuItem>)}</TextField></Grid>
                    <Grid size={{ xs: 12, md: 4 }}><FormControl fullWidth required><InputLabel id={`assignment-classes-label-${index}`} shrink>Classes</InputLabel><Select id={`assignment-classes-${index}`} labelId={`assignment-classes-label-${index}`} label="Classes" multiple displayEmpty value={group.class_ids} onChange={(event) => changeClasses(index, group, event.target.value)} renderValue={displaySelection(activeClasses, "class_id", "class_name", "Select classes")} MenuProps={{ PaperProps: { sx: { minWidth: 300 } } }}>{activeClasses.map((classRow) => <MenuItem key={classRow.class_id} value={classRow.class_id}>{classRow.class_name}</MenuItem>)}</Select></FormControl></Grid>
                    <Grid size={{ xs: 12, md: 4 }}><FormControl fullWidth disabled={!builder.academic_year_id || !group.class_ids.length}><InputLabel id={`assignment-sections-label-${index}`} shrink>Sections</InputLabel><Select id={`assignment-sections-${index}`} labelId={`assignment-sections-label-${index}`} label="Sections" multiple displayEmpty value={group.section_ids} onChange={(event) => groupSectionsChange(index, event.target.value)} renderValue={displaySelection(selectedSections(group), "section_id", "section_name", "Select sections")} MenuProps={{ PaperProps: { sx: { minWidth: 300 } } }}>{selectedSections(group).map((section) => <MenuItem key={section.section_id} value={section.section_id}>{section.section_name} — {activeClasses.find((item) => String(item.class_id) === String(section.class_id))?.class_name}</MenuItem>)}</Select></FormControl></Grid>
                </Grid></Box></Grid>)}
                <Grid size={{ xs: 12 }}><Stack direction={{ xs: "column", sm: "row" }} spacing={1.25} justifyContent={{ sm: "flex-end" }}><Button startIcon={<AddIcon />} onClick={() => setBuilder((current) => ({ ...current, assignment_groups: [...current.assignment_groups, blankGroup()] }))}>Add Subject Assignment Row</Button><Button variant="contained" onClick={saveAll} disabled={saving}>{bulkEditing ? "Save Assignment Set" : "Save All Assignments"}</Button><Button onClick={reset}>Reset</Button></Stack></Grid>
            </Grid>
        </SectionCard>}
        <SectionCard title="Teaching Assignment Directory"><FilterBar onReset={() => setFilters(initialFilters)}><TextField fullWidth label="Search" value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} placeholder="Teacher, subject, class, or section" sx={{ minWidth: 220 }} />{selectFilter("Academic Year", "academic_year_id", years, "academic_year_id", "academic_year")}{selectFilter("Teacher", "staff_id", staff, "staff_id", "first_name")}{selectFilter("Subject", "subject_id", subjects, "subject_id", "subject_name")}{selectFilter("Class", "class_id", classes, "class_id", "class_name")}{selectFilter("Section", "section_id", sections, "section_id", "section_name")}<TextField fullWidth select label="Status" value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))} sx={{ minWidth: 150 }}><MenuItem value="">All statuses</MenuItem><MenuItem value="ACTIVE">Active</MenuItem><MenuItem value="ARCHIVED">Archived</MenuItem></TextField></FilterBar>
            {loading ? <LoadingState /> : rows.length ? <Box sx={{ overflowX: "auto" }}><Table sx={{ minWidth: 930 }}><TableHead><TableRow>{["Teacher", "Subject", "Class", "Section", "Academic Year", "Status", "Actions"].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>{rows.map((row) => <TableRow key={row.assignment_id}><TableCell>{row.teacher_name}</TableCell><TableCell>{row.subject_name}</TableCell><TableCell>{row.class_name}</TableCell><TableCell>{row.section_name || "All Sections"}</TableCell><TableCell>{row.academic_year}</TableCell><TableCell><StatusChip value={row.status} /></TableCell><TableCell>{canManage && <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap><Button size="small" disabled={row.status !== "ACTIVE"} onClick={() => startBulkEdit(row)}>Bulk Edit</Button><Button size="small" onClick={() => archiveOrRestore(row)}>{row.status === "ACTIVE" ? "Archive" : "Restore"}</Button></Stack>}</TableCell></TableRow>)}</TableBody></Table></Box> : <EmptyState title="No teaching assignments" description="Create precise Teacher, Subject, and Class eligibility records." action={canManage ? <Button variant="contained" onClick={reset}>Create assignments</Button> : null} />}
        </SectionCard>
    </Box>;
}
