const normalize = (name = '') => String(name).toLowerCase().replace(/[\s-]+/g, ' ').trim();
const knownCodes = new Map([['mathematics','MATH'],['english','ENG'],['science','SCI'],['social science','SST'],['computer science','CS'],['physical education','PE']]);
export const suggestSubjectCode = (name = '') => {
    const normalized = normalize(name);
    if (knownCodes.has(normalized)) return knownCodes.get(normalized);
    return normalized.split(' ').filter(Boolean).map((word) => word[0]).join('').toUpperCase().slice(0, 6);
};
