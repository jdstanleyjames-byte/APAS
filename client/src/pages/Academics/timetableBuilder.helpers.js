export const isDraft = (version) => version?.status === "DRAFT";
export const isReadOnly = (version) => Boolean(version) && !isDraft(version);
export const canUsePermission = (user, permission) => Boolean(
    user?.permissions?.includes(permission) || user?.roles?.includes("School Administrator")
);
export const filterSections = (sections, classId, academicYearId) => sections.filter((section) =>
    String(section.class_id) === String(classId) && String(section.academic_year_id) === String(academicYearId)
);
export const filterVersions = (versions, selection) => versions.filter((version) =>
    String(version.academic_year_id) === String(selection.academic_year_id)
    && String(version.class_id) === String(selection.class_id)
    && String(version.section_id) === String(selection.section_id)
);
export const entryKey = (day, periodId) => `${day}:${periodId}`;
export const mapEntries = (entries = []) => new Map(entries.map((entry) => [entryKey(entry.day_of_week, entry.period_id), entry]));
export const blockingCount = (conflicts = []) => conflicts.filter((conflict) => conflict.blocking).length;
export const workingDayNames = (days = []) => days
    .filter((day) => typeof day === "string" || Boolean(day?.is_enabled))
    .map((day) => typeof day === "string" ? day : day.day_of_week)
    .filter(Boolean);
