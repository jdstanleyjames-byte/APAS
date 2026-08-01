import { ensureCsrfToken, getCsrfToken } from "./csrf";

export const apiFetch = async (url, options = {}) => {
    const method = (options.method || "GET").toUpperCase();
    const headers = new Headers(options.headers || {});
    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
        headers.set("X-CSRF-Token", getCsrfToken() || await ensureCsrfToken());
    }
    return fetch(url, { ...options, headers, credentials: "include" });
};
