const authService = require("../services/auth.service");
const sessionService = require("../services/session.service");
const auditService = require("../services/audit.service");
const { hashPassword } = require("../utils/password");
const db = require("../config/database");
const sendResponse = require("../utils/response");
const { checkLoginAllowed, recordFailure, recordSuccess } = require("../services/loginProtection.service");
const { parseCookies, cookieOptions } = require("../utils/security");
const { issueCsrfToken } = require("../middleware/csrf.middleware");
const { SESSION_COOKIE } = require("../middleware/auth.middleware");

const setSessionCookie = (res, token) => res.cookie(SESSION_COOKIE, token, cookieOptions(true));

const login = async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password) return sendResponse(res, 400, false, "Email and password are required", null);

    try {
        const protection = await checkLoginAllowed(req.tenant.school_id, email, req);
        if (!protection.allowed) return sendResponse(res, protection.status, false, protection.message, null);
        const user = await authService.login(req.tenant.school_id, email, password);
        if (!user) {
            await recordFailure(protection.ids);
            return sendResponse(res, 401, false, "Invalid email or password", null);
        }
        await recordSuccess(protection.ids);
        const token = await sessionService.createSession(req.tenant.school_id, user.user_id);
        await auditService.writeAuditLog({ schoolId:req.tenant.school_id, actorUserId:user.user_id, action:"auth.login", entityType:"user", entityId:String(user.user_id), ipAddress:req.ip });
        setSessionCookie(res, token);
        issueCsrfToken(req, res);
        return sendResponse(res, 200, true, "Login successful", { user: { user_id: user.user_id, full_name: user.full_name, email: user.email } });
    } catch (error) {
        console.error("Login error:", error);
        return sendResponse(res, 500, false, "Unable to sign in", null);
    }
};

const setupStatus = async (req, res) => {
    try {
        const [[row]] = await db.promise().query("SELECT COUNT(*) AS count FROM users WHERE school_id=?", [req.tenant.school_id]);
        return sendResponse(res, 200, true, "Setup status fetched", { setup_required: row.count === 0 });
    } catch (error) { return sendResponse(res, 500, false, "Unable to check setup status", null); }
};

const initialSetup = async (req, res) => {
    const fullName = String(req.body.full_name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    if (!fullName || !/^\S+@\S+\.\S+$/.test(email) || password.length < 12) return sendResponse(res,400,false,"Enter a name, valid email, and password of at least 12 characters",null);
    const connection = db.promise(); await connection.beginTransaction();
    try {
        const [[existing]] = await connection.query("SELECT COUNT(*) AS count FROM users WHERE school_id=? FOR UPDATE",[req.tenant.school_id]);
        if (existing.count) { await connection.rollback(); return sendResponse(res,409,false,"Initial setup has already been completed",null); }
        const [userResult] = await connection.query("INSERT INTO users (school_id,full_name,email,password_hash) VALUES (?,?,?,?)",[req.tenant.school_id,fullName,email,hashPassword(password)]);
        const [[role]] = await connection.query("SELECT role_id FROM roles WHERE school_id=? AND role_name='School Administrator' LIMIT 1",[req.tenant.school_id]);
        if (!role) throw new Error("School Administrator role is unavailable");
        await connection.query("INSERT INTO user_roles (user_id,role_id) VALUES (?,?)",[userResult.insertId,role.role_id]);
        await connection.query("INSERT IGNORE INTO role_permissions (role_id,permission_id) SELECT ?,permission_id FROM permissions",[role.role_id]);
        await connection.commit();
        await auditService.writeAuditLog({schoolId:req.tenant.school_id,actorUserId:userResult.insertId,action:"auth.initial_administrator_created",entityType:"user",entityId:String(userResult.insertId),afterData:{full_name:fullName,email},ipAddress:req.ip});
        const token=await sessionService.createSession(req.tenant.school_id,userResult.insertId);
        setSessionCookie(res, token);
        issueCsrfToken(req, res);
        return sendResponse(res,201,true,"Administrator account created",{user:{user_id:userResult.insertId,full_name:fullName,email}});
    } catch(error) { await connection.rollback(); console.error("Initial setup error:",error); return sendResponse(res,500,false,"Unable to create administrator account",null); }
};

const csrfToken = (req, res) => sendResponse(res, 200, true, "Security token issued", { csrf_token: issueCsrfToken(req, res) });

const logout = async (req,res) => {
    const token = parseCookies(req.get("cookie"))[SESSION_COOKIE];
    if (token) await sessionService.revokeSession(token);
    res.clearCookie(SESSION_COOKIE, cookieOptions(true));
    res.clearCookie("apas_csrf", { ...cookieOptions(false), sameSite: "strict" });
    await auditService.writeAuditLog({schoolId:req.tenant.school_id,actorUserId:req.auth.user_id,action:"auth.logout",entityType:"user",entityId:String(req.auth.user_id),ipAddress:req.ip});
    return sendResponse(res,200,true,"Logged out",null);
};

const currentUser = async (req, res) => {
    try {
        const [roles] = await db.promise().query(
            `SELECT r.role_name FROM user_roles ur JOIN roles r ON r.role_id=ur.role_id
             WHERE ur.user_id=? AND r.is_active=1 ORDER BY r.role_name`, [req.auth.user_id]
        );
        return sendResponse(res, 200, true, "Session is active", {
            user_id: req.auth.user_id, full_name: req.auth.full_name, email: req.auth.email,
            roles: roles.map((role) => role.role_name)
        });
    } catch (error) { return sendResponse(res, 500, false, "Unable to load current user", null); }
};

module.exports = { login, setupStatus, initialSetup, logout, currentUser, csrfToken };
