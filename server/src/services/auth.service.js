const db = require("../config/database");
const { verifyPassword } = require("../utils/password");

const login = async (schoolId, email, password) => {
    const [users] = await db.promise().query(
        `SELECT u.user_id, u.full_name, u.email, u.password_hash
         FROM users u WHERE u.school_id = ? AND u.email = ? AND u.is_active = 1`, [schoolId, email]
    );
    if (!users.length || !verifyPassword(password, users[0].password_hash)) return null;
    await db.promise().query("UPDATE users SET last_login_at = NOW() WHERE user_id = ?", [users[0].user_id]);
    return users[0];
};

module.exports = { login };
