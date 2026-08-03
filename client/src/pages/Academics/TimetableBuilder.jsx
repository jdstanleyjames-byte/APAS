import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import AddIcon from "@mui/icons-material/Add";
import ArchiveIcon from "@mui/icons-material/Archive";
import CheckIcon from "@mui/icons-material/Check";
import PublishIcon from "@mui/icons-material/Publish";
import SaveIcon from "@mui/icons-material/Save";
import {
    Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle,
    Grid, MenuItem, Stack, Table, TableBody, TableCell, TableHead, TableRow,
    TextField, Typography
} from "@mui/material";
import PageHeader from "../../components/ui/PageHeader";
import SectionCard from "../../components/ui/SectionCard";
import StatusChip from "../../components/ui/StatusChip";
import EmptyState from "../../components/ui/EmptyState";
import LoadingState from "../../components/ui/LoadingState";
import { useAuth } from "../../auth/AuthContext";
import { blockingCount, canUsePermission, entryKey, filterSections, isDraft, mapEntries, workingDayNames } from "./timetableBuilder.helpers";

const API = "http://localhost:3000/api";
const emptySelection = { academic_year_id: "", class_id: "", section_id: "", version_id: "" };
const emptyCell = { subject_id: "", staff_id: "", room: "", notes: "" };
const dayLabel = (day) => String(day || "").charAt(0) + String(day || "").slice(1).toLowerCase();
const messageFrom = (error, fallback) => error.response?.data?.message || fallback;

export default function TimetableBuilder() {
    const { user } = useAuth();
    const canRead = canUsePermission(user, "timetable.read");
    const canManage = canUsePermission(user, "timetable.manage");
    const canPublish = canUsePermission(user, "timetable.publish");
    const [selection, setSelection] = useState(emptySelection);
    const [catalog, setCatalog] = useState({ years: [], classes: [], sections: [], subjects: [], periods: [], days: [] });
    const [versions, setVersions] = useState([]);
    const [detail, setDetail] = useState(null);
    const [eligibleTeachers, setEligibleTeachers] = useState([]);
    const [editor, setEditor] = useState(null);
    const [cellForm, setCellForm] = useState(emptyCell);
    const [confirmAction, setConfirmAction] = useState(null);
    const [validation, setValidation] = useState(null);
    const [loadingCatalog, setLoadingCatalog] = useState(true);
    const [loadingVersion, setLoadingVersion] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const selectedVersion = detail?.version || versions.find((version) => String(version.timetable_version_id) === String(selection.version_id));
    const sections = useMemo(() => filterSections(catalog.sections, selection.class_id, selection.academic_year_id), [catalog.sections, selection.class_id, selection.academic_year_id]);
    const scopedVersions = useMemo(() => versions.filter((version) => String(version.academic_year_id) === String(selection.academic_year_id) && String(version.class_id) === String(selection.class_id) && String(version.section_id) === String(selection.section_id)), [versions, selection]);
    const periods = useMemo(() => [...catalog.periods].sort((left, right) => String(left.start_time).localeCompare(String(right.start_time)) || Number(left.display_order) - Number(right.display_order)), [catalog.periods]);
    const entries = useMemo(() => mapEntries(detail?.entries), [detail]);
    const editable = canManage && isDraft(selectedVersion);
    const activeSubjects = useMemo(() => catalog.subjects.filter((subject) => {
        if (subject.status !== "ACTIVE") return false;
        const assignments = subject.class_assignments || [];
        return assignments.length === 0 || assignments.some((assignment) => String(assignment.class_id) === String(selection.class_id) && assignment.status === "ACTIVE");
    }), [catalog.subjects, selection.class_id]);
    const subjectName = useCallback((id) => catalog.subjects.find((subject) => String(subject.subject_id) === String(id))?.subject_name || "Subject", [catalog.subjects]);
    const teacherName = useCallback((id) => {
        const teacher = eligibleTeachers.find((item) => String(item.staff_id) === String(id));
        return teacher?.teacher_name || teacher?.first_name || "Teacher";
    }, [eligibleTeachers]);

    const loadCatalog = useCallback(async () => {
        setLoadingCatalog(true);
        try {
            const [years, classes, sectionsResponse, subjects, periodsResponse, daysResponse] = await Promise.all([
                axios.get(`${API}/academic-years`), axios.get(`${API}/structure/classes`), axios.get(`${API}/structure/sections`),
                axios.get(`${API}/subjects`), axios.get(`${API}/timetable-periods`), axios.get(`${API}/timetable-periods/working-days`)
            ]);
            setCatalog({
                years: years.data.data?.rows || years.data.data || [], classes: classes.data.data || [], sections: sectionsResponse.data.data || [],
                subjects: subjects.data.data || [], periods: periodsResponse.data.data || [], days: workingDayNames(daysResponse.data.data || [])
            });
        } catch (requestError) {
            setError(messageFrom(requestError, "Unable to load timetable setup data."));
        } finally {
            setLoadingCatalog(false);
        }
    }, []);

    const loadVersions = useCallback(async (scope = selection) => {
        if (!scope.academic_year_id || !scope.class_id || !scope.section_id) { setVersions([]); return; }
        try {
            const response = await axios.get(`${API}/timetable-builder/versions`, { params: scope });
            setVersions(response.data.data || []);
        } catch (requestError) {
            setError(messageFrom(requestError, "Unable to load timetable versions."));
        }
    }, [selection]);

    const loadVersion = useCallback(async (versionId) => {
        if (!versionId) { setDetail(null); return; }
        setLoadingVersion(true);
        try {
            const response = await axios.get(`${API}/timetable-builder/versions/${versionId}`);
            setDetail(response.data.data);
        } catch (requestError) {
            setDetail(null); setError(messageFrom(requestError, "Unable to load this timetable version."));
        } finally {
            setLoadingVersion(false);
        }
    }, []);

    useEffect(() => { if (canRead) void loadCatalog(); }, [canRead, loadCatalog]);
    useEffect(() => { if (canRead) void loadVersions(); }, [canRead, loadVersions]);
    useEffect(() => { if (canRead) void loadVersion(selection.version_id); }, [canRead, loadVersion, selection.version_id]);
    useEffect(() => {
        if (!editor || !cellForm.subject_id || !selection.academic_year_id || !selection.class_id || !selection.section_id) { setEligibleTeachers([]); return; }
        let active = true;
        axios.get(`${API}/teaching-assignments/eligible`, { params: { academic_year_id: selection.academic_year_id, subject_id: cellForm.subject_id, class_id: selection.class_id, section_id: selection.section_id } })
            .then((response) => { if (active) setEligibleTeachers(response.data.data || []); })
            .catch((requestError) => { if (active) setError(messageFrom(requestError, "Unable to load eligible teachers.")); });
        return () => { active = false; };
    }, [cellForm.subject_id, editor, selection.academic_year_id, selection.class_id, selection.section_id]);

    const changeSelection = (field, value) => {
        setError(""); setSuccess(""); setValidation(null);
        setSelection((current) => {
            if (field === "academic_year_id" || field === "class_id") return { ...current, [field]: value, section_id: "", version_id: "" };
            if (field === "section_id") return { ...current, section_id: value, version_id: "" };
            return { ...current, [field]: value };
        });
        if (field !== "version_id") setDetail(null);
    };

    const createDraft = async () => {
        if (!selection.academic_year_id || !selection.class_id || !selection.section_id) { setError("Select an Academic Year, Class, and Section before creating a draft."); return; }
        setSaving(true); setError("");
        try {
            const response = await axios.post(`${API}/timetable-builder/versions`, { academic_year_id: selection.academic_year_id, class_id: selection.class_id, section_id: selection.section_id });
            const version = response.data.data;
            const next = { ...selection, version_id: version.timetable_version_id };
            setSelection(next); setSuccess("New timetable draft created."); await loadVersions(next); await loadVersion(version.timetable_version_id);
        } catch (requestError) { setError(messageFrom(requestError, "Unable to create timetable draft.")); }
        finally { setSaving(false); }
    };

    const openEditor = (day, period) => {
        if (!editable || period.period_type !== "TEACHING") return;
        const existing = entries.get(entryKey(day, period.period_id));
        setEditor({ day, period, entry: existing });
        setCellForm({ subject_id: existing?.subject_id || "", staff_id: existing?.staff_id || "", room: existing?.room || "", notes: existing?.notes || "" });
        setError("");
    };
    const closeEditor = () => { setEditor(null); setCellForm(emptyCell); setEligibleTeachers([]); };
    const saveCell = async () => {
        if (!editor || !selectedVersion) return;
        setSaving(true); setError("");
        try {
            const response = await axios.put(`${API}/timetable-builder/versions/${selectedVersion.timetable_version_id}/entries`, { day_of_week: editor.day, period_id: editor.period.period_id, ...cellForm });
            setSuccess(response.data.message || "Timetable cell saved."); closeEditor(); await loadVersion(selectedVersion.timetable_version_id);
        } catch (requestError) {
            const data = requestError.response?.data?.data;
            if (data?.conflicts) setValidation({ valid: false, blocking_conflict_count: data.blocking_conflict_count || blockingCount(data.conflicts), conflicts: data.conflicts, validated_at: new Date().toISOString() });
            setError(messageFrom(requestError, "Unable to save timetable cell."));
        } finally { setSaving(false); }
    };
    const clearCell = async () => {
        if (!editor?.entry || !selectedVersion) return;
        setSaving(true); setError("");
        try {
            const response = await axios.delete(`${API}/timetable-builder/versions/${selectedVersion.timetable_version_id}/entries/${editor.entry.timetable_entry_id}`);
            setSuccess(response.data.message || "Timetable cell cleared."); closeEditor(); await loadVersion(selectedVersion.timetable_version_id);
        } catch (requestError) { setError(messageFrom(requestError, "Unable to clear timetable cell.")); }
        finally { setSaving(false); }
    };
    const validate = async () => {
        if (!selectedVersion) return;
        setSaving(true); setError("");
        try { const response = await axios.post(`${API}/timetable-builder/versions/${selectedVersion.timetable_version_id}/validate`); setValidation(response.data.data); setSuccess(response.data.data.valid ? "Timetable validation passed." : "Timetable validation found conflicts."); }
        catch (requestError) { setError(messageFrom(requestError, "Unable to validate timetable.")); }
        finally { setSaving(false); }
    };
    const runLifecycle = async () => {
        if (!selectedVersion || !confirmAction) return;
        setSaving(true); setError("");
        try {
            const response = await axios.post(`${API}/timetable-builder/versions/${selectedVersion.timetable_version_id}/${confirmAction}`);
            setSuccess(response.data.message); setConfirmAction(null); await loadVersions(); await loadVersion(selectedVersion.timetable_version_id);
        } catch (requestError) {
            const data = requestError.response?.data?.data;
            if (data?.conflicts) setValidation({ valid: false, blocking_conflict_count: data.blocking_conflict_count || blockingCount(data.conflicts), conflicts: data.conflicts, validated_at: new Date().toISOString() });
            setError(messageFrom(requestError, `Unable to ${confirmAction} timetable.`)); setConfirmAction(null);
        } finally { setSaving(false); }
    };

    if (!canRead) return <EmptyState title="Timetable access is restricted" description="You need timetable read permission to view Timetable Builder." />;
    if (loadingCatalog) return <LoadingState />;

    return <Box>
        <PageHeader title="Timetable Builder" description="Build and validate weekly timetables by academic year, class, and section." action={canManage ? <Button variant="contained" startIcon={<AddIcon />} onClick={createDraft} disabled={saving || !selection.academic_year_id || !selection.class_id || !selection.section_id}>New Draft</Button> : null} />
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>{success}</Alert>}

        <SectionCard title="Timetable scope" helperText="Choose an Academic Year, Class, and Section to view its version history.">
            <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}><TextField fullWidth select label="Academic Year" value={selection.academic_year_id} onChange={(event) => changeSelection("academic_year_id", event.target.value)}><MenuItem value="">Select Academic Year</MenuItem>{catalog.years.map((year) => <MenuItem key={year.academic_year_id} value={year.academic_year_id}>{year.academic_year} {year.status ? `(${year.status})` : ""}</MenuItem>)}</TextField></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}><TextField fullWidth select label="Class" value={selection.class_id} disabled={!selection.academic_year_id} onChange={(event) => changeSelection("class_id", event.target.value)}><MenuItem value="">Select Class</MenuItem>{catalog.classes.map((item) => <MenuItem key={item.class_id} value={item.class_id}>{item.class_name} {item.status !== "ACTIVE" ? "(Archived)" : ""}</MenuItem>)}</TextField></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}><TextField fullWidth select label="Section" value={selection.section_id} disabled={!selection.class_id} onChange={(event) => changeSelection("section_id", event.target.value)}><MenuItem value="">Select Section</MenuItem>{sections.map((item) => <MenuItem key={item.section_id} value={item.section_id}>{item.section_name} {item.status !== "ACTIVE" ? "(Archived)" : ""}</MenuItem>)}</TextField></Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}><TextField fullWidth select label="Timetable Version" value={selection.version_id} disabled={!selection.section_id} onChange={(event) => changeSelection("version_id", event.target.value)}><MenuItem value="">Select Version</MenuItem>{scopedVersions.map((item) => <MenuItem key={item.timetable_version_id} value={item.timetable_version_id}>v{item.version_number} — {item.name} ({item.status})</MenuItem>)}</TextField></Grid>
            </Grid>
        </SectionCard>

        {!selection.academic_year_id ? <EmptyState title="No Academic Year selected" description="Choose an Academic Year to begin." /> : !selection.class_id ? <EmptyState title="No Class selected" description="Choose a Class to continue." /> : !selection.section_id ? <EmptyState title="No Section selected" description="Choose a Section to load timetable versions." /> : !selection.version_id ? <EmptyState title="No timetable version" description="Create a Draft to start scheduling this class section." action={canManage ? <Button variant="contained" onClick={createDraft}>Create Draft</Button> : null} /> : loadingVersion ? <LoadingState /> : <>
            <SectionCard title="Version actions" helperText={isDraft(selectedVersion) ? "Draft cells save individually. Validate before publishing." : "This historical version is read-only."}>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ sm: "center" }}>
                    <StatusChip value={selectedVersion?.status} />
                    <Box sx={{ flexGrow: 1 }} />
                    <Button startIcon={<SaveIcon />} onClick={() => { void loadVersion(selectedVersion?.timetable_version_id); setSuccess("Draft changes are already saved."); }} disabled={!editable || saving}>Save Draft</Button>
                    <Button startIcon={<CheckIcon />} onClick={validate} disabled={!isDraft(selectedVersion) || saving}>Validate</Button>
                    {canPublish && <Button variant="contained" startIcon={<PublishIcon />} onClick={() => setConfirmAction("publish")} disabled={!isDraft(selectedVersion) || saving}>Publish</Button>}
                    {canManage && <Button color="warning" startIcon={<ArchiveIcon />} onClick={() => setConfirmAction("archive")} disabled={!selectedVersion || selectedVersion.status === "ARCHIVED" || saving}>Archive</Button>}
                </Stack>
            </SectionCard>

            <SectionCard title="Weekly timetable" helperText="Teaching cells are editable only while the selected version is a Draft. Scroll horizontally on smaller screens.">
                {!catalog.days.length ? <EmptyState title="No enabled working days" description="Configure working days in Timetable Period Management before building a timetable." /> : <Box sx={{ overflowX: "auto", border: "1px solid", borderColor: "divider", borderRadius: 1 }}><Table stickyHeader sx={{ minWidth: 920, "& .period-column": { position: "sticky", left: 0, zIndex: 2, backgroundColor: "background.paper", minWidth: 180 } }}><TableHead><TableRow><TableCell className="period-column" sx={{ zIndex: 4 }}>Period</TableCell>{catalog.days.map((day) => <TableCell key={day} align="center" sx={{ minWidth: 170 }}>{dayLabel(day)}</TableCell>)}</TableRow></TableHead><TableBody>{periods.map((period) => <TableRow key={period.period_id}><TableCell className="period-column"><Typography fontWeight={600}>{period.period_name}</Typography><Typography variant="caption" color="text.secondary">{String(period.start_time).slice(0, 5)}–{String(period.end_time).slice(0, 5)} · {period.period_type}</Typography></TableCell>{catalog.days.map((day) => { const applies = (period.working_days || []).includes(day); const current = entries.get(entryKey(day, period.period_id)); const teaching = period.period_type === "TEACHING"; if (!applies) return <TableCell key={day} align="center" sx={{ color: "text.disabled" }}>—</TableCell>; if (!teaching) return <TableCell key={day} align="center"><Chip size="small" label={period.period_type} variant="outlined" /></TableCell>; return <TableCell key={day} sx={{ p: 1 }}><Button fullWidth variant={current ? "outlined" : "text"} onClick={() => openEditor(day, period)} disabled={!editable} sx={{ minHeight: 68, justifyContent: "flex-start", alignItems: "flex-start", textAlign: "left", whiteSpace: "normal" }}>{current ? <Stack spacing={0.25}><Typography variant="body2" fontWeight={600}>{subjectName(current.subject_id)}</Typography><Typography variant="caption">{teacherName(current.staff_id)}</Typography>{current.room && <Typography variant="caption" color="text.secondary">{current.room}</Typography>}</Stack> : editable ? "+ Add Lesson" : "—"}</Button></TableCell>; })}</TableRow>)}</TableBody></Table></Box>}
            </SectionCard>

            {validation && <SectionCard title={validation.valid ? "Validation passed" : "Validation conflicts"} helperText={validation.valid ? `Validated ${new Date(validation.validated_at).toLocaleString()}` : `${validation.blocking_conflict_count || blockingCount(validation.conflicts)} blocking conflict(s) require attention.`}><Alert severity={validation.valid ? "success" : "warning"} sx={{ mb: 2 }}>{validation.valid ? "This draft can be published." : "Resolve the listed conflicts before publishing."}</Alert>{!validation.valid && <Box sx={{ overflowX: "auto" }}><Table sx={{ minWidth: 850 }}><TableHead><TableRow>{["Type", "Day", "Period", "Class / Section", "Subject", "Teacher", "Room", "Message"].map((label) => <TableCell key={label}>{label}</TableCell>)}</TableRow></TableHead><TableBody>{validation.conflicts.map((item, index) => <TableRow key={`${item.conflict_type}-${index}`} hover><TableCell><Chip size="small" label={item.conflict_type.replaceAll("_", " ")} color="warning" /></TableCell><TableCell>{item.day || "—"}</TableCell><TableCell>{item.period || "—"}</TableCell><TableCell>{item.class || "—"} / {item.section || "—"}</TableCell><TableCell>{item.subject || "—"}</TableCell><TableCell>{item.teacher || "—"}</TableCell><TableCell>{item.room || "—"}</TableCell><TableCell>{item.message}</TableCell></TableRow>)}</TableBody></Table></Box>}</SectionCard>}
        </>}

        <Dialog open={Boolean(editor)} onClose={closeEditor} fullWidth maxWidth="sm"><DialogTitle>{editor?.entry ? "Edit timetable cell" : "Add timetable cell"}</DialogTitle><DialogContent><Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{editor && `${dayLabel(editor.day)} · ${editor.period.period_name}`}</Typography><Grid container spacing={2} sx={{ pt: 0.5 }}><Grid size={{ xs: 12 }}><TextField fullWidth select label="Subject" value={cellForm.subject_id} onChange={(event) => setCellForm((current) => ({ ...current, subject_id: event.target.value, staff_id: "" }))}><MenuItem value="">Select subject</MenuItem>{activeSubjects.map((subject) => <MenuItem key={subject.subject_id} value={subject.subject_id}>{subject.subject_name}</MenuItem>)}</TextField></Grid><Grid size={{ xs: 12 }}><TextField fullWidth select label="Eligible Teacher" value={cellForm.staff_id} disabled={!cellForm.subject_id} onChange={(event) => setCellForm((current) => ({ ...current, staff_id: event.target.value }))}><MenuItem value="">Select eligible teacher</MenuItem>{eligibleTeachers.map((teacher) => <MenuItem key={teacher.staff_id} value={teacher.staff_id}>{teacher.teacher_name || `${teacher.first_name} ${teacher.last_name || ""}`}</MenuItem>)}</TextField></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Room (optional)" value={cellForm.room} onChange={(event) => setCellForm((current) => ({ ...current, room: event.target.value }))} /></Grid><Grid size={{ xs: 12 }}><TextField fullWidth multiline minRows={3} label="Notes (optional)" value={cellForm.notes} onChange={(event) => setCellForm((current) => ({ ...current, notes: event.target.value }))} /></Grid></Grid></DialogContent><DialogActions sx={{ px: 3, pb: 2 }}>{editor?.entry && <Button color="error" onClick={clearCell} disabled={saving}>Clear Cell</Button>}<Box sx={{ flexGrow: 1 }} /><Button onClick={closeEditor} disabled={saving}>Cancel</Button><Button variant="contained" onClick={saveCell} disabled={saving || !cellForm.subject_id || !cellForm.staff_id}>Save Cell</Button></DialogActions></Dialog>
        <Dialog open={Boolean(confirmAction)} onClose={() => setConfirmAction(null)}><DialogTitle>{confirmAction === "publish" ? "Publish timetable?" : "Archive timetable?"}</DialogTitle><DialogContent><Typography>{confirmAction === "publish" ? "Publishing makes this version read-only. Validation will run first." : "Archived versions remain in history but cannot be edited."}</Typography></DialogContent><DialogActions><Button onClick={() => setConfirmAction(null)}>Cancel</Button><Button color={confirmAction === "archive" ? "warning" : "primary"} variant="contained" onClick={runLifecycle} disabled={saving}>{confirmAction === "publish" ? "Publish" : "Archive"}</Button></DialogActions></Dialog>
    </Box>;
}
