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
        // Later integration slices create school-owned admissions and staff records.
        // Remove dependent rows before their class, academic-year, department, and school parents.
        await connection.query("DELETE d FROM admission_application_documents d JOIN admission_applications a ON a.application_id=d.application_id JOIN schools s ON s.school_id=a.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE n FROM admission_application_notes n JOIN admission_applications a ON a.application_id=n.application_id JOIN schools s ON s.school_id=a.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE h FROM admission_application_history h JOIN admission_applications a ON a.application_id=h.application_id JOIN schools s ON s.school_id=a.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE a FROM admission_applications a JOIN schools s ON s.school_id=a.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE h FROM class_teacher_assignment_history h JOIN class_teacher_assignments a ON a.class_teacher_assignment_id=h.class_teacher_assignment_id JOIN schools s ON s.school_id=a.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE a FROM class_teacher_assignments a JOIN schools s ON s.school_id=a.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE h FROM teacher_substitution_history h JOIN teacher_substitutions s ON s.substitution_id=h.substitution_id JOIN schools sc ON sc.school_id=s.school_id WHERE sc.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE s FROM teacher_substitutions s JOIN schools sc ON sc.school_id=s.school_id WHERE sc.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        // Migration 017 adds school-owned timetable records. Remove children first so
        // test-school cleanup remains valid when a prior interrupted run left data.
        await connection.query("DELETE e FROM timetable_entries e JOIN timetable_versions v ON v.timetable_version_id=e.timetable_version_id JOIN schools s ON s.school_id=e.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE h FROM timetable_publication_history h JOIN schools s ON s.school_id=h.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE v FROM timetable_versions v JOIN schools s ON s.school_id=v.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE a FROM teacher_teaching_assignments a JOIN schools s ON s.school_id=a.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE a FROM staff_subject_assignments a JOIN schools s ON s.school_id=a.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE a FROM staff_class_assignments a JOIN schools s ON s.school_id=a.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE st FROM staff st JOIN schools s ON s.school_id=st.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        // Admissions retain creator and history actors. Remove those school-owned
        // records before deleting test users on a repeated integration run.
        await connection.query("DELETE FROM auth_network_rate_limits");
        await connection.query("DELETE FROM auth_login_attempts");
        await connection.query("DELETE FROM auth_sessions");
        await connection.query("DELETE FROM audit_logs");
        await connection.query("DELETE FROM user_roles");
        await connection.query("DELETE FROM users");
        await connection.query("DELETE FROM role_permissions");
        await connection.query("DELETE FROM roles");
        await connection.query("DELETE pd FROM timetable_period_days pd JOIN schools s ON s.school_id=pd.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE p FROM timetable_periods p JOIN schools s ON s.school_id=p.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE wd FROM school_working_days wd JOIN schools s ON s.school_id=wd.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE a FROM subject_department_assignments a JOIN schools s ON s.school_id=a.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE d FROM departments d JOIN schools s ON s.school_id=d.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE a FROM subject_class_assignments a JOIN subjects sub ON sub.subject_id=a.subject_id JOIN schools s ON s.school_id=sub.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE sub FROM subjects sub JOIN schools s ON s.school_id=sub.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE cs FROM class_sections cs JOIN schools s ON s.school_id=cs.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
        await connection.query("DELETE c FROM school_classes c JOIN schools s ON s.school_id=c.school_id WHERE s.school_code IN ('AUTH-TEST-A','AUTH-TEST-B')");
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

    test("subjects preserve class applicability history and enforce tenant, state, and permission rules", async () => {
        await db.promise().query("DELETE FROM auth_network_rate_limits");
        await db.promise().query("DELETE FROM auth_login_attempts");
        await createCsrf();
        let response=await request("/api/v1/auth/login",{method:"POST",headers:csrfHeaders(),body:JSON.stringify({email:"stan@example.test",password:"a-secure-password"})});
        assert.equal(response.status,200); const cookies=responseCookies(response); cookie=`${cookieValue(cookies,"apas_session")}; ${cookieValue(cookies,"apas_csrf")}`; csrf=decodeURIComponent(cookieValue(cookies,"apas_csrf").split("=")[1]);
        const createClass=(body)=>request("/api/structure/classes",{method:"POST",headers:csrfHeaders(),body:JSON.stringify(body)});
        response=await createClass({class_name:"Subject Test One",class_code:"SUB1",display_order:50}); assert.equal(response.status,201); const classOne=(await response.json()).data;
        response=await createClass({class_name:"Subject Test Two",class_code:"SUB2",display_order:51}); assert.equal(response.status,201); const classTwo=(await response.json()).data;
        response=await request(`/api/structure/classes/${classTwo.class_id}/archive`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        const save=(body,id)=>request(`/api/subjects${id?`/${id}`:""}`,{method:id?"PUT":"POST",headers:csrfHeaders(),body:JSON.stringify(body)});
        response=await save({subject_name:"Mathematics",subject_code:"MATH",subject_type:"CORE",display_order:1,class_ids:[classOne.class_id,classTwo.class_id]}); assert.equal(response.status,400);
        response=await request(`/api/structure/classes/${classTwo.class_id}/restore`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        response=await save({subject_name:"Mathematics",subject_code:"MATH",subject_type:"CORE",display_order:1,class_ids:[classOne.class_id,classTwo.class_id]}); assert.equal(response.status,201); const subject=(await response.json()).data; assert.equal(subject.class_assignments.length,2);
        response=await save({subject_name:"Other Mathematics",subject_code:"MATH",subject_type:"CORE",display_order:2,class_ids:[]}); assert.equal(response.status,409);
        response=await save({subject_name:"Mathematics Advanced",subject_code:"MATH",subject_type:"CORE",display_order:2,class_ids:[classOne.class_id]},subject.subject_id); assert.equal(response.status,200);
        response=await request("/api/subjects",{headers:{Cookie:cookie}}); let saved=(await response.json()).data.find((row)=>row.subject_id===subject.subject_id); assert.equal(saved.class_assignments.find((item)=>item.class_id===classTwo.class_id).status,"ARCHIVED");
        response=await request(`/api/subjects/${subject.subject_id}/archive`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        response=await save({subject_name:"Blocked",subject_code:"BLOCK",subject_type:"CORE",display_order:0,class_ids:[]},subject.subject_id); assert.equal(response.status,409);
        response=await request(`/api/subjects/${subject.subject_id}/restore`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        const [[role]]=await db.promise().query("SELECT r.role_id FROM roles r JOIN role_permissions rp ON rp.role_id=r.role_id JOIN permissions p ON p.permission_id=rp.permission_id WHERE r.school_id=? AND p.permission_key='subject.manage' LIMIT 1",[schoolA]);
        await db.promise().query("DELETE rp FROM role_permissions rp JOIN permissions p ON p.permission_id=rp.permission_id WHERE rp.role_id=? AND p.permission_key='subject.manage'",[role.role_id]);
        response=await save({subject_name:"Permission Blocked",subject_code:"PB",subject_type:"CORE",display_order:3,class_ids:[]}); assert.equal(response.status,403);
        await db.promise().query("INSERT IGNORE INTO role_permissions(role_id,permission_id) SELECT ?,permission_id FROM permissions WHERE permission_key='subject.manage'",[role.role_id]);
        const [[auditCount]]=await db.promise().query("SELECT COUNT(*) AS total FROM audit_logs WHERE school_id=? AND entity_type='subject'",[schoolA]); assert.ok(auditCount.total>=4);
        process.env.APAS_DEFAULT_SCHOOL_CODE="AUTH-TEST-B"; response=await request("/api/subjects",{headers:{Cookie:cookie}}); assert.equal(response.status,401); process.env.APAS_DEFAULT_SCHOOL_CODE="AUTH-TEST-A";
    });

    test("departments keep subject membership history and enforce state, tenant, and permission rules", async () => {
        await db.promise().query("DELETE FROM auth_network_rate_limits"); await db.promise().query("DELETE FROM auth_login_attempts"); await createCsrf();
        let response=await request("/api/v1/auth/login",{method:"POST",headers:csrfHeaders(),body:JSON.stringify({email:"stan@example.test",password:"a-secure-password"})}); assert.equal(response.status,200);
        const cookies=responseCookies(response); cookie=`${cookieValue(cookies,"apas_session")}; ${cookieValue(cookies,"apas_csrf")}`; csrf=decodeURIComponent(cookieValue(cookies,"apas_csrf").split("=")[1]);
        const createSubject=body=>request("/api/subjects",{method:"POST",headers:csrfHeaders(),body:JSON.stringify(body)});
        response=await createSubject({subject_name:"Department Test Subject",subject_code:"DTS",subject_type:"CORE",display_order:60,class_ids:[]}); assert.equal(response.status,201); const subject=(await response.json()).data;
        const save=(body,id)=>request(`/api/departments${id?`/${id}`:""}`,{method:id?"PUT":"POST",headers:csrfHeaders(),body:JSON.stringify(body)});
        response=await save({department_name:"Science Department",department_code:"SCI",display_order:1,subject_ids:[subject.subject_id]}); assert.equal(response.status,201); const department=(await response.json()).data; assert.equal(department.subject_assignments.length,1);
        response=await save({department_name:"Duplicate",department_code:"SCI",display_order:2,subject_ids:[]}); assert.equal(response.status,409);
        response=await save({department_name:"Science Department Updated",department_code:"SCI",display_order:3,subject_ids:[]},department.department_id); assert.equal(response.status,200);
        response=await request("/api/departments",{headers:{Cookie:cookie}}); let saved=(await response.json()).data.find(row=>row.department_id===department.department_id); assert.equal(saved.subject_assignments[0].status,"ARCHIVED");
        response=await request(`/api/subjects/${subject.subject_id}/archive`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        response=await save({department_name:"Bad Subject",department_code:"BAD",display_order:4,subject_ids:[subject.subject_id]}); assert.equal(response.status,400);
        response=await request(`/api/subjects/${subject.subject_id}/restore`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        response=await request(`/api/departments/${department.department_id}/archive`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        response=await save({department_name:"Blocked",department_code:"BLK",display_order:5,subject_ids:[]},department.department_id); assert.equal(response.status,409);
        response=await request(`/api/departments/${department.department_id}/restore`,{method:"POST",headers:csrfHeaders()}); assert.equal(response.status,200);
        const [[role]]=await db.promise().query("SELECT r.role_id FROM roles r JOIN role_permissions rp ON rp.role_id=r.role_id JOIN permissions p ON p.permission_id=rp.permission_id WHERE r.school_id=? AND p.permission_key='department.manage' LIMIT 1",[schoolA]);
        await db.promise().query("DELETE rp FROM role_permissions rp JOIN permissions p ON p.permission_id=rp.permission_id WHERE rp.role_id=? AND p.permission_key='department.manage'",[role.role_id]);
        response=await save({department_name:"Permission Blocked",department_code:"PBDEP",display_order:6,subject_ids:[]}); assert.equal(response.status,403);
        await db.promise().query("INSERT IGNORE INTO role_permissions(role_id,permission_id) SELECT ?,permission_id FROM permissions WHERE permission_key='department.manage'",[role.role_id]);
        const [[auditCount]]=await db.promise().query("SELECT COUNT(*) AS total FROM audit_logs WHERE school_id=? AND entity_type='department'",[schoolA]); assert.ok(auditCount.total>=4);
        process.env.APAS_DEFAULT_SCHOOL_CODE="AUTH-TEST-B"; response=await request("/api/departments",{headers:{Cookie:cookie}}); assert.equal(response.status,401); process.env.APAS_DEFAULT_SCHOOL_CODE="AUTH-TEST-A";
    });

    test("timetable periods enforce enabled days, time overlaps, lifecycle, tenant and audit rules", async () => {
        await db.promise().query("DELETE FROM auth_network_rate_limits"); await createCsrf(); let response=await request("/api/v1/auth/login",{method:"POST",headers:csrfHeaders(),body:JSON.stringify({email:"stan@example.test",password:"a-secure-password"})});assert.equal(response.status,200);const cookies=responseCookies(response);cookie=`${cookieValue(cookies,"apas_session")}; ${cookieValue(cookies,"apas_csrf")}`;csrf=decodeURIComponent(cookieValue(cookies,"apas_csrf").split("=")[1]);
        response=await request('/api/timetable-periods/working-days',{method:'PUT',headers:csrfHeaders(),body:JSON.stringify({working_days:['MONDAY','SATURDAY']})});assert.equal(response.status,200);const save=(body,id)=>request(`/api/timetable-periods${id?`/${id}`:''}`,{method:id?'PUT':'POST',headers:csrfHeaders(),body:JSON.stringify(body)});
        response=await save({period_name:'Period 1',period_code:'P1',start_time:'08:00',end_time:'08:45',period_type:'TEACHING',display_order:1,working_days:['MONDAY']});assert.equal(response.status,201);const first=(await response.json()).data;
        response=await save({period_name:'Bad',period_code:'BAD',start_time:'10:00',end_time:'09:00',period_type:'BREAK',display_order:2,working_days:['MONDAY']});assert.equal(response.status,400);
        response=await save({period_name:'Overlap',period_code:'P2',start_time:'08:30',end_time:'09:00',period_type:'TEACHING',display_order:2,working_days:['MONDAY']});assert.equal(response.status,409);
        response=await save({period_name:'Saturday Activity',period_code:'ACT',start_time:'08:30',end_time:'09:00',period_type:'ACTIVITY',display_order:2,working_days:['SATURDAY']});assert.equal(response.status,201);
        response=await request(`/api/timetable-periods/${first.period_id}/archive`,{method:'POST',headers:csrfHeaders()});assert.equal(response.status,200);response=await request(`/api/timetable-periods/${first.period_id}/restore`,{method:'POST',headers:csrfHeaders()});assert.equal(response.status,200);const [[n]]=await db.promise().query("SELECT COUNT(*) total FROM audit_logs WHERE school_id=? AND entity_type='timetable_period'",[schoolA]);assert.ok(n.total>=3);process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-B';response=await request('/api/timetable-periods',{headers:{Cookie:cookie}});assert.equal(response.status,401);process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-A';
    });
    test("staff is tenant-scoped, audited, assignable, and protected", async () => {
        await db.promise().query("DELETE FROM auth_network_rate_limits"); await createCsrf(); let response=await request("/api/v1/auth/login",{method:"POST",headers:csrfHeaders(),body:JSON.stringify({email:"stan@example.test",password:"a-secure-password"})});assert.equal(response.status,200);const cookies=responseCookies(response);cookie=`${cookieValue(cookies,"apas_session")}; ${cookieValue(cookies,"apas_csrf")}`;csrf=decodeURIComponent(cookieValue(cookies,"apas_csrf").split("=")[1]);
        const [dep]=await db.promise().query("INSERT INTO departments(school_id,department_name,department_code,display_order) VALUES(?,'Staff Test Department','STF',99)",[schoolA]);const [sub]=await db.promise().query("INSERT INTO subjects(school_id,subject_name,subject_code,subject_type,display_order) VALUES(?,'Staff Test Subject','STS','CORE',99)",[schoolA]);const [cls]=await db.promise().query("INSERT INTO school_classes(school_id,class_name,class_code,display_order) VALUES(?,'Staff Test Class','STC',99)",[schoolA]);
        const save=(body,id)=>request(`/api/staff${id?`/${id}`:''}`,{method:id?'PUT':'POST',headers:csrfHeaders(),body:JSON.stringify(body)});const body={employee_id:'EMP-9001',first_name:'Staff',last_name:'Tester',email:'staff@test.local',joining_date:'2026-01-01',staff_type:'TEACHER',department_id:dep.insertId,subject_ids:[sub.insertId],class_ids:[cls.insertId]};response=await save(body);assert.equal(response.status,201);const staff=(await response.json()).data;
        response=await save({...body,employee_id:'EMP-9001',email:'other@test.local'});assert.equal(response.status,409);response=await save({...body,employee_id:'EMP-9002'});assert.equal(response.status,409);response=await save({...body,first_name:'Updated'},staff.staff_id);assert.equal(response.status,200);const [[subjectCount]]=await db.promise().query("SELECT COUNT(*) total FROM staff_subject_assignments WHERE staff_id=? AND status='ACTIVE'",[staff.staff_id]);assert.equal(subjectCount.total,1);response=await request(`/api/staff/${staff.staff_id}/archive`,{method:'POST',headers:csrfHeaders()});assert.equal(response.status,200);response=await request(`/api/staff/${staff.staff_id}/restore`,{method:'POST',headers:csrfHeaders()});assert.equal(response.status,200);const [[auditCount]]=await db.promise().query("SELECT COUNT(*) total FROM audit_logs WHERE school_id=? AND entity_type='staff'",[schoolA]);assert.ok(auditCount.total>=4);response=await request('/api/staff',{headers:{Cookie:''}});assert.equal(response.status,401);process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-B';response=await request('/api/staff',{headers:{Cookie:cookie}});assert.equal(response.status,401);process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-A';
    });
    test("admission applications are isolated, audited, searchable and never create students", async () => {
        await db.promise().query("DELETE FROM auth_network_rate_limits"); await createCsrf(); let response=await request("/api/v1/auth/login",{method:"POST",headers:csrfHeaders(),body:JSON.stringify({email:"stan@example.test",password:"a-secure-password"})});assert.equal(response.status,200);const cookies=responseCookies(response);cookie=`${cookieValue(cookies,"apas_session")}; ${cookieValue(cookies,"apas_csrf")}`;csrf=decodeURIComponent(cookieValue(cookies,"apas_csrf").split("=")[1]);
        const [year]=await db.promise().query("INSERT INTO academic_years(school_id,academic_year,start_date,end_date,status,is_active) VALUES(?,'Admission Test 2026','2026-01-01','2026-12-31','DRAFT',FALSE)",[schoolA]);const [cls]=await db.promise().query("INSERT INTO school_classes(school_id,class_name,class_code,display_order) VALUES(?,'Admission Class','ADM',500)",[schoolA]);const body={first_name:'Asha',last_name:'Applicant',gender:'Female',date_of_birth:'2018-01-02',parent_mobile:'9999999999',academic_year_id:year.insertId,applying_class_id:cls.insertId};
        response=await request('/api/admissions',{method:'POST',headers:csrfHeaders(),body:JSON.stringify(body)});assert.equal(response.status,201);let data=await response.json();const application=data.data.application;assert.match(application.application_number,/^APP-\d{4}-\d{6}$/);response=await request('/api/admissions',{method:'POST',headers:csrfHeaders(),body:JSON.stringify(body)});assert.equal(response.status,201);data=await response.json();assert.ok(data.data.duplicate_warning.length);
        response=await request(`/api/admissions/${application.application_id}`,{method:'PUT',headers:csrfHeaders(),body:JSON.stringify({...body,last_name:'Updated'})});assert.equal(response.status,200);response=await request(`/api/admissions/${application.application_id}/submit`,{method:'POST',headers:csrfHeaders(),body:'{}'});assert.equal(response.status,200);response=await request(`/api/admissions/${application.application_id}/approve`,{method:'POST',headers:csrfHeaders(),body:'{}'});assert.equal(response.status,200);response=await request(`/api/admissions/${application.application_id}`,{headers:{Cookie:cookie}});assert.equal(response.status,200);data=await response.json();assert.equal(data.data.application.status,'APPROVED');assert.ok(data.data.history.length>=3);const [[students]]=await db.promise().query('SELECT COUNT(*) total FROM students WHERE school_id=?',[schoolA]);assert.equal(students.total,0);const [[auditCount]]=await db.promise().query("SELECT COUNT(*) total FROM audit_logs WHERE school_id=? AND entity_type='admission_application'",[schoolA]);assert.ok(auditCount.total>=3);response=await request('/api/admissions',{headers:{Cookie:''}});assert.equal(response.status,401);process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-B';response=await request(`/api/admissions/${application.application_id}`,{headers:{Cookie:cookie}});assert.equal(response.status,401);process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-A';
    });
    test("timetable lifecycle uses shared validation, history, permissions, tenant isolation and audits", async () => {
        await db.promise().query("DELETE FROM auth_network_rate_limits"); await db.promise().query("DELETE FROM auth_login_attempts"); await createCsrf();
        let response=await request("/api/v1/auth/login",{method:"POST",headers:csrfHeaders(),body:JSON.stringify({email:"stan@example.test",password:"a-secure-password"})}); assert.equal(response.status,200);
        let cookies=responseCookies(response); cookie=`${cookieValue(cookies,"apas_session")}; ${cookieValue(cookies,"apas_csrf")}`; csrf=decodeURIComponent(cookieValue(cookies,"apas_csrf").split("=")[1]);
        const connection=db.promise();
        const [year]=await connection.query("INSERT INTO academic_years(school_id,academic_year,start_date,end_date,status,is_active) VALUES(?,'Timetable Test 2040','2040-01-01','2040-12-31','ACTIVE',TRUE)",[schoolA]);
        const [classRow]=await connection.query("INSERT INTO school_classes(school_id,class_name,class_code,display_order) VALUES(?,'Timetable Test Class','TTB',800)",[schoolA]);
        const [section]=await connection.query("INSERT INTO class_sections(school_id,class_id,academic_year_id,section_name,section_code,status) VALUES(?,?,?,'A','A','ACTIVE')",[schoolA,classRow.insertId,year.insertId]);
        const [subject]=await connection.query("INSERT INTO subjects(school_id,subject_name,subject_code,subject_type,display_order) VALUES(?,'Timetable Test Subject','TTS','CORE',800)",[schoolA]);
        const [teacher]=await connection.query("INSERT INTO staff(school_id,employee_id,first_name,last_name,joining_date,email,employment_status,staff_type) VALUES(?,'TT-800','Timetable','Teacher','2040-01-01','timetable.teacher@test.local','ACTIVE','TEACHER')",[schoolA]);
        const [period]=await connection.query("INSERT INTO timetable_periods(school_id,period_name,period_code,start_time,end_time,period_type,display_order,status) VALUES(?,'Timetable Test Period','TTP','08:00','08:45','TEACHING',800,'ACTIVE')",[schoolA]);
        await connection.query("INSERT INTO timetable_period_days(period_id,school_id,day_of_week) VALUES(?,?, 'MONDAY')",[period.insertId,schoolA]);
        await connection.query("INSERT INTO teacher_teaching_assignments(school_id,staff_id,subject_id,class_id,section_id,academic_year_id,status) VALUES(?,?,?,?,?,?, 'ACTIVE')",[schoolA,teacher.insertId,subject.insertId,classRow.insertId,null,year.insertId]);
        const createVersion=body=>request('/api/timetable-builder/versions',{method:'POST',headers:csrfHeaders(),body:JSON.stringify(body)});
        const scope={academic_year_id:year.insertId,class_id:classRow.insertId,section_id:section.insertId,name:'Timetable Test'};
        response=await createVersion(scope); assert.equal(response.status,201); const draft=(await response.json()).data;
        const save=(versionId,body)=>request(`/api/timetable-builder/versions/${versionId}/entries`,{method:'PUT',headers:csrfHeaders(),body:JSON.stringify(body)});
        const cell={day_of_week:'MONDAY',period_id:period.insertId,subject_id:subject.insertId,staff_id:teacher.insertId,room:'Room TT'};
        response=await save(draft.timetable_version_id,cell); assert.equal(response.status,201); const created=(await response.json()).data;
        response=await request(`/api/timetable-builder/versions/${draft.timetable_version_id}/validate`,{method:'POST',headers:csrfHeaders()}); assert.equal(response.status,200); let validation=await response.json(); assert.equal(validation.data.valid,true);
        response=await save(draft.timetable_version_id,{...cell,notes:'Updated'}); assert.equal(response.status,200);
        response=await request(`/api/timetable-builder/versions/${draft.timetable_version_id}/entries/${created.timetable_entry_id}`,{method:'DELETE',headers:csrfHeaders()}); assert.equal(response.status,200);
        response=await save(draft.timetable_version_id,cell); assert.equal(response.status,201);
        response=await createVersion({...scope,name:'Conflicted'}); assert.equal(response.status,201); const conflicted=(await response.json()).data;
        response=await save(conflicted.timetable_version_id,cell); assert.equal(response.status,409); validation=await response.json(); assert.equal(validation.data.conflicts.some(item=>item.blocking),true);
        await connection.query("INSERT INTO timetable_entries(timetable_version_id,school_id,day_of_week,period_id,subject_id,staff_id,room) VALUES(?,?,?,?,?,?,?)",[conflicted.timetable_version_id,schoolA,'MONDAY',period.insertId,subject.insertId,teacher.insertId,'Room TT']);
        response=await request(`/api/timetable-builder/versions/${conflicted.timetable_version_id}/validate`,{method:'POST',headers:csrfHeaders()}); assert.equal(response.status,200); validation=await response.json(); assert.equal(validation.data.valid,false);
        response=await request(`/api/timetable-builder/versions/${conflicted.timetable_version_id}/publish`,{method:'POST',headers:csrfHeaders()}); assert.equal(response.status,409); assert.ok((await response.json()).data.conflicts.length);
        response=await request(`/api/timetable-builder/versions/${conflicted.timetable_version_id}/archive`,{method:'POST',headers:csrfHeaders()}); assert.equal(response.status,200); assert.equal((await response.json()).data.status,'ARCHIVED');
        response=await request(`/api/timetable-builder/versions/${draft.timetable_version_id}/publish`,{method:'POST',headers:csrfHeaders()}); assert.equal(response.status,200); const published=(await response.json()).data; assert.equal(published.status,'PUBLISHED');
        response=await save(draft.timetable_version_id,cell); assert.equal(response.status,409);
        response=await request(`/api/timetable-builder/versions/${draft.timetable_version_id}/archive`,{method:'POST',headers:csrfHeaders()}); assert.equal(response.status,200); assert.equal((await response.json()).data.status,'ARCHIVED');
        response=await save(draft.timetable_version_id,cell); assert.equal(response.status,409);
        response=await request(`/api/timetable-builder/versions/${draft.timetable_version_id}/archive`,{method:'POST',headers:csrfHeaders()}); assert.equal(response.status,409);
        response=await request('/api/timetable-builder/versions',{headers:{Cookie:cookie}}); assert.equal(response.status,200); const listed=(await response.json()).data; assert.ok(listed.some(item=>item.timetable_version_id===draft.timetable_version_id)); assert.ok(listed.some(item=>item.timetable_version_id===conflicted.timetable_version_id));
        const [[history]]=await connection.query("SELECT COUNT(*) total FROM timetable_publication_history WHERE school_id=? AND timetable_version_id=?",[schoolA,draft.timetable_version_id]); assert.ok(history.total>=2);
        const [[auditCount]]=await connection.query("SELECT COUNT(*) total FROM audit_logs WHERE school_id=? AND entity_type IN ('timetable_version','timetable_entry')",[schoolA]); assert.ok(auditCount.total>=6);
        const [[role]]=await connection.query("SELECT r.role_id FROM roles r JOIN role_permissions rp ON rp.role_id=r.role_id JOIN permissions p ON p.permission_id=rp.permission_id WHERE r.school_id=? AND p.permission_key='timetable.manage' LIMIT 1",[schoolA]); await connection.query("DELETE rp FROM role_permissions rp JOIN permissions p ON p.permission_id=rp.permission_id WHERE rp.role_id=? AND p.permission_key='timetable.manage'",[role.role_id]);
        response=await createVersion({...scope,name:'Permission blocked'}); assert.equal(response.status,403); await connection.query("INSERT IGNORE INTO role_permissions(role_id,permission_id) SELECT ?,permission_id FROM permissions WHERE permission_key='timetable.manage'",[role.role_id]);
        process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-B'; response=await request(`/api/timetable-builder/versions/${draft.timetable_version_id}`,{headers:{Cookie:cookie}}); assert.equal(response.status,401); process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-A';
    });
    test("Class Teacher assignments are tenant-safe, historical, configurable, and attendance-ready", async () => {
        await db.promise().query("DELETE FROM auth_network_rate_limits"); await db.promise().query("DELETE FROM auth_login_attempts"); await createCsrf();
        let response=await request("/api/v1/auth/login",{method:"POST",headers:csrfHeaders(),body:JSON.stringify({email:"stan@example.test",password:"a-secure-password"})}); assert.equal(response.status,200);
        const cookies=responseCookies(response); cookie=`${cookieValue(cookies,"apas_session")}; ${cookieValue(cookies,"apas_csrf")}`; csrf=decodeURIComponent(cookieValue(cookies,"apas_csrf").split("=")[1]); const connection=db.promise();
        const [year]=await connection.query("INSERT INTO academic_years(school_id,academic_year,start_date,end_date,status,is_active) VALUES(?,'Class Teacher 2050','2050-01-01','2050-12-31','DRAFT',FALSE)",[schoolA]);
        const [classRow]=await connection.query("INSERT INTO school_classes(school_id,class_name,class_code,display_order) VALUES(?,'Class Teacher Grade','CTG',900)",[schoolA]);
        const [sectionA]=await connection.query("INSERT INTO class_sections(school_id,class_id,academic_year_id,section_name,section_code,status) VALUES(?,?,?,'A','A','ACTIVE')",[schoolA,classRow.insertId,year.insertId]);
        const [sectionB]=await connection.query("INSERT INTO class_sections(school_id,class_id,academic_year_id,section_name,section_code,status) VALUES(?,?,?,'B','B','ACTIVE')",[schoolA,classRow.insertId,year.insertId]);
        const staff=async(id,name)=>{const[r]=await connection.query("INSERT INTO staff(school_id,employee_id,first_name,last_name,joining_date,email,employment_status,staff_type) VALUES(?,?,?,?,? ,?,'ACTIVE','TEACHER')",[schoolA,id,name,'Teacher','2050-01-01',`${id.toLowerCase()}@test.local`]);return r.insertId}; const primary=await staff('CT-901','Primary'),co=await staff('CT-902','Co'),next=await staff('CT-903','Next');
        const create=body=>request('/api/class-teachers',{method:'POST',headers:csrfHeaders(),body:JSON.stringify(body)}); const base={academic_year_id:year.insertId,class_id:classRow.insertId,section_id:sectionA.insertId,primary_staff_id:primary,co_staff_id:co,effective_start_date:'2050-01-01'};
        response=await create(base);assert.equal(response.status,201);let payload=await response.json();const assignment=payload.data.assignment;assert.equal(assignment.co_staff_id,co);
        response=await create({...base,primary_staff_id:co,co_staff_id:co});assert.equal(response.status,400); response=await create({...base,primary_staff_id:next});assert.equal(response.status,409);
        response=await request(`/api/class-teachers/${assignment.class_teacher_assignment_id}/reassign`,{method:'POST',headers:csrfHeaders(),body:JSON.stringify({primary_staff_id:next,co_staff_id:co,effective_start_date:'2050-06-01',previous_effective_end_date:'2050-05-31',reason:'Term two handover'})});assert.equal(response.status,201); const replacement=(await response.json()).data.assignment;
        response=await request(`/api/class-teachers/resolve?section_id=${sectionA.insertId}&date=2050-06-15`,{headers:{Cookie:cookie}});assert.equal(response.status,200);assert.equal((await response.json()).data.primary_staff_id,next);
        response=await request(`/api/class-teachers/${replacement.class_teacher_assignment_id}/archive`,{method:'POST',headers:csrfHeaders()});assert.equal(response.status,200);response=await request(`/api/class-teachers/${replacement.class_teacher_assignment_id}/restore`,{method:'POST',headers:csrfHeaders()});assert.equal(response.status,200);
        response=await request('/api/class-teachers/settings',{method:'PUT',headers:csrfHeaders(),body:JSON.stringify({class_teacher_multi_section_allowed:true,prefer_class_teacher_first_teaching_period:false})});assert.equal(response.status,200);
        response=await create({...base,section_id:sectionB.insertId,primary_staff_id:next,co_staff_id:null});assert.equal(response.status,201);
        const [[history]]=await connection.query("SELECT COUNT(*) total FROM class_teacher_assignment_history WHERE school_id=?",[schoolA]);assert.ok(history.total>=4);const [[auditCount]]=await connection.query("SELECT COUNT(*) total FROM audit_logs WHERE school_id=? AND entity_type='class_teacher_assignment'",[schoolA]);assert.ok(auditCount.total>=4);
        const [[role]]=await connection.query("SELECT r.role_id FROM roles r JOIN role_permissions rp ON rp.role_id=r.role_id JOIN permissions p ON p.permission_id=rp.permission_id WHERE r.school_id=? AND p.permission_key='class_teacher.manage' LIMIT 1",[schoolA]);await connection.query("DELETE rp FROM role_permissions rp JOIN permissions p ON p.permission_id=rp.permission_id WHERE rp.role_id=? AND p.permission_key='class_teacher.manage'",[role.role_id]);response=await create({...base,section_id:sectionB.insertId,primary_staff_id:primary});assert.equal(response.status,403);await connection.query("INSERT IGNORE INTO role_permissions(role_id,permission_id) SELECT ?,permission_id FROM permissions WHERE permission_key='class_teacher.manage'",[role.role_id]);
        process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-B';response=await request(`/api/class-teachers/${replacement.class_teacher_assignment_id}`,{headers:{Cookie:cookie}});assert.equal(response.status,401);process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-A';
    });
    test("Teacher substitutions preserve Published timetables, enforce lifecycle, conflicts, resolution, permissions, and audit history", async () => {
        await db.promise().query("DELETE FROM auth_network_rate_limits"); await db.promise().query("DELETE FROM auth_login_attempts"); await createCsrf(); let response=await request('/api/v1/auth/login',{method:'POST',headers:csrfHeaders(),body:JSON.stringify({email:'stan@example.test',password:'a-secure-password'})});assert.equal(response.status,200);const cookies=responseCookies(response);cookie=`${cookieValue(cookies,'apas_session')}; ${cookieValue(cookies,'apas_csrf')}`;csrf=decodeURIComponent(cookieValue(cookies,'apas_csrf').split('=')[1]);const c=db.promise();
        const [year]=await c.query("INSERT INTO academic_years(school_id,academic_year,start_date,end_date,status,is_active) VALUES(?,'Substitution 2060','2060-01-01','2060-12-31','DRAFT',FALSE)",[schoolA]);const [classRow]=await c.query("INSERT INTO school_classes(school_id,class_name,class_code,display_order) VALUES(?,'Substitution Class','SUB',950)",[schoolA]);const [section]=await c.query("INSERT INTO class_sections(school_id,class_id,academic_year_id,section_name,section_code,status) VALUES(?,?,?,'A','A','ACTIVE')",[schoolA,classRow.insertId,year.insertId]);const [subject]=await c.query("INSERT INTO subjects(school_id,subject_name,subject_code,subject_type,display_order) VALUES(?,'Substitution Subject','SSU','CORE',950)",[schoolA]);
        const mkStaff=async(id,name,status='ACTIVE')=>{const[r]=await c.query("INSERT INTO staff(school_id,employee_id,first_name,last_name,joining_date,email,employment_status,staff_type) VALUES(?,?,?,?,?,? ,?,'TEACHER')",[schoolA,id,name,'Teacher','2060-01-01',`${id.toLowerCase()}@test.local`,status]);return r.insertId};const original=await mkStaff('SB-1','Original'),substitute=await mkStaff('SB-2','Substitute'),inactive=await mkStaff('SB-3','Inactive','ARCHIVED');const [period]=await c.query("INSERT INTO timetable_periods(school_id,period_name,period_code,start_time,end_time,period_type,display_order,status) VALUES(?,'Sub Period','SUBP','08:00','08:45','TEACHING',950,'ACTIVE')",[schoolA]);await c.query("INSERT INTO timetable_period_days(period_id,school_id,day_of_week) VALUES(?,?,'MONDAY')",[period.insertId,schoolA]);await c.query("INSERT INTO teacher_teaching_assignments(school_id,staff_id,subject_id,class_id,section_id,academic_year_id,status) VALUES(?,?,?,?,?,?, 'ACTIVE')",[schoolA,substitute,subject.insertId,classRow.insertId,null,year.insertId]);
        const [version]=await c.query("INSERT INTO timetable_versions(school_id,academic_year_id,class_id,section_id,version_number,status,name) VALUES(?,?,?,?,1,'PUBLISHED','Sub Published')",[schoolA,year.insertId,classRow.insertId,section.insertId]);const [entry]=await c.query("INSERT INTO timetable_entries(timetable_version_id,school_id,day_of_week,period_id,subject_id,staff_id) VALUES(?,?, 'MONDAY',?,?,?)",[version.insertId,schoolA,period.insertId,subject.insertId,original]);const payload={substitution_date:'2060-01-07',timetable_entry_id:entry.insertId,substitute_staff_id:substitute,reason:'TEACHER_ABSENT'}; // Wednesday date only affects operational exception, not template weekday.
        response=await request('/api/substitutions',{method:'POST',headers:csrfHeaders(),body:JSON.stringify(payload)});assert.equal(response.status,201);let substitution=(await response.json()).data;response=await request(`/api/substitutions/${substitution.substitution_id}`,{method:'PUT',headers:csrfHeaders(),body:JSON.stringify({...payload,notes:'Updated draft'})});assert.equal(response.status,200);response=await request(`/api/substitutions/resolve?date=2060-01-07&timetable_entry_id=${entry.insertId}`,{headers:{Cookie:cookie}});assert.equal((await response.json()).data.effective_staff_id,original);response=await request(`/api/substitutions/${substitution.substitution_id}/submit`,{method:'POST',headers:csrfHeaders()});assert.equal(response.status,200);response=await request(`/api/substitutions/${substitution.substitution_id}/approve`,{method:'POST',headers:csrfHeaders(),body:'{}'});assert.equal(response.status,200);response=await request(`/api/substitutions/resolve?date=2060-01-07&timetable_entry_id=${entry.insertId}`,{headers:{Cookie:cookie}});assert.equal((await response.json()).data.effective_staff_id,substitute);response=await request(`/api/substitutions/${substitution.substitution_id}/complete`,{method:'POST',headers:csrfHeaders(),body:'{}'});assert.equal(response.status,200);
        response=await request('/api/substitutions',{method:'POST',headers:csrfHeaders(),body:JSON.stringify({...payload,substitute_staff_id:inactive})});assert.equal(response.status,400);const [[auditCount]]=await c.query("SELECT COUNT(*) total FROM audit_logs WHERE school_id=? AND entity_type='teacher_substitution'",[schoolA]);assert.ok(auditCount.total>=4);const [[role]]=await c.query("SELECT r.role_id FROM roles r JOIN role_permissions rp ON rp.role_id=r.role_id JOIN permissions p ON p.permission_id=rp.permission_id WHERE r.school_id=? AND p.permission_key='substitution.manage' LIMIT 1",[schoolA]);await c.query("DELETE rp FROM role_permissions rp JOIN permissions p ON p.permission_id=rp.permission_id WHERE rp.role_id=? AND p.permission_key='substitution.manage'",[role.role_id]);response=await request('/api/substitutions',{method:'POST',headers:csrfHeaders(),body:JSON.stringify(payload)});assert.equal(response.status,403);await c.query("INSERT IGNORE INTO role_permissions(role_id,permission_id) SELECT ?,permission_id FROM permissions WHERE permission_key='substitution.manage'",[role.role_id]);process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-B';response=await request(`/api/substitutions/${substitution.substitution_id}`,{headers:{Cookie:cookie}});assert.equal(response.status,401);process.env.APAS_DEFAULT_SCHOOL_CODE='AUTH-TEST-A';
    });
}
