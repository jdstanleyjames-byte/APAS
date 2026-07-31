const csrfToken = () => document.cookie.split("; ").find((cookie) => cookie.startsWith("apas_csrf="))?.split("=")[1];

export const apiFetch = (url, options = {}) => {
    const method = (options.method || "GET").toUpperCase();
    const headers = new Headers(options.headers || {});
    if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
        const token = csrfToken();
        if (token) headers.set("X-CSRF-Token", decodeURIComponent(token));
    }
    return fetch(url, { ...options, headers, credentials: "include" });
};
