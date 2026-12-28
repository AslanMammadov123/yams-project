export const LANGUAGES = ["English", "Turkish"];

export function isBilkentEmail(email) {
    return typeof email === "string" &&
        email.length <= 120 &&
        /^[^\s@]+@(?:[a-z0-9-]+\.)*bilkent\.edu\.tr$/i.test(email);
}

export function getSectorIds(value) {
    if (value === undefined) return [];
    return Array.isArray(value) ? value : [value];
}

export function validSectorSelection(ids) {
    return ids.length <= 5 &&
        new Set(ids).size === ids.length &&
        ids.every(id => typeof id === "string" && /^[1-9]\d{0,8}$/.test(id));
}

export function hasPdfHeader(buffer) {
    return Buffer.isBuffer(buffer) && buffer.subarray(0, 5).toString() === "%PDF-";
}
