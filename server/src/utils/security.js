const crypto = require("crypto");

const hashValue = (value) => crypto.createHash("sha256").update(String(value || "")).digest("hex");
const secureEqual = (left, right) => {
    if (!left || !right) return false;
    const leftBuffer = Buffer.from(String(left));
    const rightBuffer = Buffer.from(String(right));
    return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
};

const parseCookies = (header = "") => Object.fromEntries(header.split(";").map((part) => {
    const index = part.indexOf("=");
    if (index < 0) return ["", ""];
    return [part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1).trim())];
}).filter(([key]) => key));

const cookieOptions = (httpOnly) => ({
    httpOnly,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.APAS_COOKIE_SAME_SITE || "lax",
    path: "/",
    maxAge: Number(process.env.APAS_SESSION_MAX_AGE_MS || 28800000),
});

const getNetworkIdentifier = (req) => {
    const ip = String(req.ip || req.socket?.remoteAddress || "unknown");
    if (ip.includes(":")) return `${ip.split(":").slice(0, 4).join(":")}/64`;
    return ip;
};

module.exports = { hashValue, secureEqual, parseCookies, cookieOptions, getNetworkIdentifier };
