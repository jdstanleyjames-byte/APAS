export const splitAgeMonths = (value) => {
  const total = Number(value);
  if (!Number.isInteger(total) || total < 0) return { years: "", months: "" };
  return { years: Math.floor(total / 12), months: total % 12 };
};

export const combineAgeMonths = (years, months, { optional = false } = {}) => {
  if (optional && years === "" && months === "") return null;
  const y = Number(years); const m = Number(months);
  if (!Number.isInteger(y) || y < 0 || !Number.isInteger(m) || m < 0 || m > 11 || (y === 0 && m === 0 && !optional)) throw new Error("Enter a valid age using whole years and 0–11 months.");
  return y * 12 + m;
};

export const formatAgeMonths = (value, empty = "Not set") => {
  if (value === null || value === undefined || value === "") return empty;
  const { years, months } = splitAgeMonths(value);
  if (years === "") return empty;
  return `${years} Year${years === 1 ? "" : "s"}${months ? ` ${months} Month${months === 1 ? "" : "s"}` : ""}`;
};

export const formatDate = (value) => value ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${String(value).slice(0, 10)}T00:00:00Z`)) : "Not set";
