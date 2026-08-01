const test = require("node:test");
const assert = require("node:assert/strict");

// Runs only against a disposable database explicitly selected by the operator.
// Example: APAS_INTEGRATION_TEST=true APAS_TEST_DB_NAME=apas_test npm test
const enabled = process.env.APAS_INTEGRATION_TEST === "true";
const testDatabase = process.env.APAS_TEST_DB_NAME || "";

if (!enabled || !/^apas_test(?:_|$)/.test(testDatabase)) {
    test("authentication integration suite requires an explicitly named disposable APAS test database", { skip: true }, () => {});
} else {
    process.env.APAS_DB_NAME = testDatabase;
    process.env.APAS_DEFAULT_SCHOOL_CODE = "AUTH-TEST-A";
    process.env.APAS_LOGIN_MAX_FAILURES = "5";
    process.env.APAS_NETWORK_RATE_MAX_REQUESTS = "2";
    const http = require("node:http");
    const db = require("../src/config/database");
    const app = require("../src/app");
    let server;
    let baseUrl;
    let cookie;
    let csrf;
    let schoolA;
    let schoolB;

    const responseCookies = (response) => response.headers.getSetCookie();
    const cookieValue = (cookies, name) => cookies.find((value) => value.startsWith(`${name}=`))?.split(";")[0];
    const request = async (path, options = {}) => fetch(`${baseUrl}${path}`, { redirect: "manual", ...options, headers: { Origin: "http://localhost:5173", ...(options.headers || {}) } });
    const csrfHeaders = () => ({ Cookie: cookie, "X-CSRF-Token": csrf, "Content-Type": "application/json" });
    const createCsrf = async () => {
        const response = await request("/api/v1/auth/csrf-token");
        const cookies = responseCookies(response);
        const csrfCookie = cookieValue(cookies, "apas_csrf");
        csrf = decodeURIComponent(csrfCookie.split("=")[1]);
        cookie = csrfCookie;
    };

    test.before(async () => {
        const connection = db.promise();
        await connection.query("DELETE FROM auth_network_rate_limits");
        await connection.query("DELETE FROM auth_login_attempts");
        await connection.query("DELETE FROM auth_sessions");
        await connection.query("DELETE FROM audit_logs");
        await connection.query("DELETE FROM user_roles");
        await connection.query("DELETE FROM users");
        await connection.query("DELETE FROM role_permissions");
        await connection.query("DELETE FROM roles");
        await connection.query("DELETE ay FROM academic_years ay JOIN schools s ON s.school_id=ay.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE FROM schools WHERE school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        const [a] = await connection.query("INSERT INTO schools (school_code,school_name,timezone) VALUES ('AUTH-TEST-A','Authentication Test A','UTC')");
        const [b] = await connection.query("INSERT INTO schools (school_code,school_name,timezone) VALUES ('AUTH-TEST-B','Authentication Test B','UTC')");
        schoolA = a.insertId; schoolB = b.insertId;
        for (const schoolId of [schoolA, schoolB]) {
            const [role] = await connection.query("INSERT INTO roles (school_id,role_name,is_system_role) VALUES (?,'School Administrator',TRUE)", [schoolId]);
            await connection.query("INSERT INTO role_permissions (role_id,permission_id) SELECT ?,permission_id FROM permissions", [role.insertId]);
        }
        server = http.createServer(app);
        await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        await createCsrf();
    });

    test.after(async () => {
        await new Promise((resolve) => server.close(resolve));
        db.end();
    });

    test("initial setup, duplicate rejection, login, CSRF, logout and session expiry controls", async () => {
        let response = await request("/api/v1/auth/initial-setup", { method: "POST", headers: csrfHeaders(), body: JSON.stringify({ full_name: "Stan", email: "stan@example.test", password: "a-secure-password" }) });
        assert.equal(response.status, 201);
        const setupCookies = responseCookies(response);
        cookie = `${cookieValue(setupCookies, "apas_session")}; ${cookieValue(setupCookies, "apas_csrf")}`;
        csrf = decodeURIComponent(cookieValue(setupCookies, "apas_csrf").split("=")[1]);
        await response.json();

        response = await request("/api/v1/auth/initial-setup", { method: "POST", headers: csrfHeaders(), body: JSON.stringify({ full_name: "Other", email: "other@example.test", password: "a-secure-password" }) });
        assert.equal(response.status, 409);
        response = await request("/api/v1/school/profile", { headers: { Cookie: cookie } });
        assert.equal(response.status, 200);
        response = await request("/api/v1/school/profile", { method: "PUT", headers: csrfHeaders(), body: JSON.stringify({ school_name: "Authentication Test A", timezone: "UTC" }) });
        assert.equal(response.status, 200);
        response = await request("/api/v1/school/profile", { method: "PUT", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify({ school_name: "Blocked", timezone: "UTC" }) });
        assert.equal(response.status, 403);
        response = await request("/api/v1/auth/logout", { method: "POST", headers: csrfHeaders() });
        assert.equal(response.status, 200);
        response = await request("/api/v1/school/profile", { headers: { Cookie: cookie } });
        assert.equal(response.status, 401);
    });

    test("failed login, cooldown, network limit, revoked, expired, idle and cross-tenant sessions are rejected", async () => {
        await createCsrf();
        const login = (email, password) => request("/api/v1/auth/login", { method: "POST", headers: csrfHeaders(), body: JSON.stringify({ email, password }) });
        let response = await login("stan@example.test", "wrong-password");
        assert.equal(response.status, 401);
        response = await login("other-one@example.test", "wrong-password");
        assert.equal(response.status, 401);
        response = await login("other-two@example.test", "wrong-password");
        assert.equal(response.status, 429);
        await db.promise().query("DELETE FROM auth_network_rate_limits");
        for (let index = 0; index < 4; index += 1) {
            await db.promise().query("DELETE FROM auth_network_rate_limits");
            response = await login("stan@example.test", "wrong-password");
            assert.equal(response.status, 401);
        }
        await db.promise().query("DELETE FROM auth_network_rate_limits");
        response = await login("stan@example.test", "a-secure-password"); assert.equal(response.status, 429);
        await db.promise().query("DELETE FROM auth_login_attempts");
        await db.promise().query("DELETE FROM auth_network_rate_limits");
        response = await login("stan@example.test", "a-secure-password"); assert.equal(response.status, 200);
        const loginCookie = cookieValue(responseCookies(response), "apas_session");
        const tokenHash = require("../src/utils/security").hashValue(loginCookie.split("=")[1]);
        await db.promise().query("UPDATE auth_sessions SET revoked_at=NOW() WHERE token_hash=?", [tokenHash]);
        response = await request("/api/v1/school/profile", { headers: { Cookie: loginCookie } }); assert.equal(response.status, 401);
        await db.promise().query("DELETE FROM auth_network_rate_limits");
        response = await login("stan@example.test", "a-secure-password");
        const expiredHash = require("../src/utils/security").hashValue(cookieValue(responseCookies(response), "apas_session").split("=")[1]);
        await db.promise().query("UPDATE auth_sessions SET expires_at=DATE_SUB(NOW(),INTERVAL 1 MINUTE) WHERE token_hash=?", [expiredHash]);
        response = await request("/api/v1/school/profile", { headers: { Cookie: cookieValue(responseCookies(response), "apas_session") } }); assert.equal(response.status, 401);
        await db.promise().query("DELETE FROM auth_network_rate_limits");
        response = await login("stan@example.test", "a-secure-password");
        const idleCookie = cookieValue(responseCookies(response), "apas_session");
        await db.promise().query("UPDATE auth_sessions SET idle_expires_at=DATE_SUB(NOW(),INTERVAL 1 MINUTE) WHERE token_hash=?", [require("../src/utils/security").hashValue(idleCookie.split("=")[1])]);
        response = await request("/api/v1/school/profile", { headers: { Cookie: idleCookie } }); assert.equal(response.status, 401);
        await db.promise().query("DELETE FROM auth_network_rate_limits");
        response = await login("stan@example.test", "a-secure-password");
        const crossTenantCookie = cookieValue(responseCookies(response), "apas_session");
        process.env.APAS_DEFAULT_SCHOOL_CODE = "AUTH-TEST-B";
        response = await request("/api/v1/school/profile", { headers: { Cookie: crossTenantCookie } }); assert.equal(response.status, 401);
        process.env.APAS_DEFAULT_SCHOOL_CODE = "AUTH-TEST-A";
    });

    test("academic-year lifecycle is tenant-scoped, audited, and reflected in School Profile", async () => {
        await createCsrf();
        let response = await request("/api/v1/auth/login", { method:"POST", headers:csrfHeaders(), body:JSON.stringify({email:"stan@example.test",password:"a-secure-password"}) });
        assert.equal(response.status, 200);
        const cookies=responseCookies(response); cookie=`${cookieValue(cookies,"apas_session")}; ${cookieValue(cookies,"apas_csrf")}`; csrf=decodeURIComponent(cookieValue(cookies,"apas_csrf").split("=")[1]);
        const create=(body)=>request("/api/academic-years",{method:"POST",headers:csrfHeaders(),body:JSON.stringify(body)});
        response=await create({academic_year:"2030-2031",start_date:"2030-06-01",end_date:"2031-05-31",description:"First"}); assert.equal(response.status,201); const first=(await response.json()).data;
        response=await create({academic_year:"Bad",start_date:"2031-01-01",end_date:"2030-01-01"}); assert.equal(response.status,400);
        response=await create({academic_year:"Overlap",start_date:"2031-01-01",end_date:"2032-01-01"}); assert.equal(response.status,409);
        response=await request(`/api/academic-years/${first.academic_year_id}/activate`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        response=await request("/api/v1/school/profile",{headers:{Cookie:cookie}}); assert.equal((await response.json()).data.active_academic_year,"2030-2031");
        response=await create({academic_year:"2031-2032",start_date:"2031-06-01",end_date:"2032-05-31"}); const second=(await response.json()).data;
        response=await request(`/api/academic-years/${second.academic_year_id}/activate`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        response=await request(`/api/academic-years/${first.academic_year_id}`,{headers:{Cookie:cookie}}); assert.equal((await response.json()).data.status,"CLOSED");
        response=await request(`/api/academic-years/${first.academic_year_id}`,{method:"PUT",headers:csrfHeaders(),body:JSON.stringify({academic_year:"No",start_date:"2030-06-01",end_date:"2031-05-31"})}); assert.equal(response.status,409);
        response=await request(`/api/academic-years/${second.academic_year_id}/close`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        response=await request(`/api/academic-years/${second.academic_year_id}/archive`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        response=await request(`/api/academic-years/${second.academic_year_id}`,{method:"PUT",headers:csrfHeaders(),body:JSON.stringify({academic_year:"No",start_date:"2031-06-01",end_date:"2032-05-31"})}); assert.equal(response.status,409);
        const [[auditCount]]=await db.promise().query("SELECT COUNT(*) AS total FROM audit_logs WHERE school_id=? AND entity_type='academic_year'",[schoolA]); assert.ok(auditCount.total>=5);
        response=await request("/api/academic-years",{headers:{Cookie:""}}); assert.equal(response.status,401);
        process.env.APAS_DEFAULT_SCHOOL_CODE="AUTH-TEST-B"; response=await request("/api/academic-years",{headers:{Cookie:cookie}}); assert.equal(response.status,401); process.env.APAS_DEFAULT_SCHOOL_CODE="AUTH-TEST-A";
    });
}
