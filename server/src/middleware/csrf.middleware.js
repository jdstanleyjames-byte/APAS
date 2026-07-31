const crypto = require("crypto");
const { parseCookies, cookieOptions, secureEqual } = require("../utils/security");

const CSRF_COOKIE = "apas_csrf";
const csrfToken = (req) => parseCookies(req.get("cookie"))[CSRF_COOKIE];

const issueCsrfToken = (req, res) => {
    const token = crypto.randomBytes(32).toString("base64url");
    res.cookie(CSRF_COOKIE, token, { ...cookieOptions(false), sameSite: "strict" });
    return token;
};

const allowedOrigins = () => (process.env.APAS_WEB_ORIGIN || "http://localhost:5173").split(",").map((origin) => origin.trim()).filter(Boolean);

const requireCsrf = (req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    const origin = req.get("origin");
    if (origin && !allowedOrigins().includes(origin)) return res.status(403).json({ success: false, message: "Request origin is not allowed", data: null });
    if (!secureEqual(csrfToken(req), req.get("x-csrf-token"))) return res.status(403).json({ success: false, message: "Your security token is missing or invalid. Refresh and try again.", data: null });
    return next();
};

module.exports = { CSRF_COOKIE, issueCsrfToken, requireCsrf };
