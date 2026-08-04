export const substitutionReasonLabel = (value) => String(value || "").toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

export const availableSubstitutes = (teachers = []) => teachers.filter((teacher) => teacher.available);
