const normalize = (name = "") => String(name).toLowerCase().replace(/[\s-]+/g, " ").trim();

const knownCodes = new Map([
    ["kindergarten", "KG"], ["kinder garten", "KG"],
    ["lower kindergarten", "LKG"], ["upper kindergarten", "UKG"],
    ["pre kindergarten", "PRE-KG"], ["nursery", "NUR"]
]);

export const suggestClassCode = (name = "") => {
    const normalized = normalize(name);
    if (knownCodes.has(normalized)) return knownCodes.get(normalized);
    const numbered = normalized.match(/^(grade|class)\s*(\d+)$/);
    if (numbered) return `${numbered[1] === "grade" ? "G" : "C"}${numbered[2]}`;
    return normalized.split(" ").filter(Boolean).map((word) => word[0]).join("").toUpperCase().slice(0, 6);
};
