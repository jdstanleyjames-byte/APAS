const db = require("../config/database");

const format = (row) => row && ({ ...row, start_date: String(row.start_date).slice(0, 10), end_date: String(row.end_date).slice(0, 10), is_active: row.status === "ACTIVE" });
const getById = async (schoolId, id, connection = db.promise()) => {
    const [rows] = await connection.query("SELECT academic_year_id,school_id,academic_year,start_date,end_date,status,description FROM academic_years WHERE school_id=? AND academic_year_id=?", [schoolId, id]);
    return format(rows[0]);
};
const list = async (schoolId, { status, page = 1, pageSize = 25, sortBy = "start_date", sortDirection = "DESC" } = {}) => {
    const allowedSorts = ["academic_year", "start_date", "end_date", "status"];
    const sort = allowedSorts.includes(sortBy) ? sortBy : "start_date";
    const direction = String(sortDirection).toUpperCase() === "ASC" ? "ASC" : "DESC";
    const size = Math.min(Math.max(Number(pageSize) || 25, 1), 100); const current = Math.max(Number(page) || 1, 1);
    const values = [schoolId]; let where = "school_id=?";
    if (status) { where += " AND status=?"; values.push(status); }
    const [rows] = await db.promise().query(`SELECT academic_year_id,academic_year,start_date,end_date,status,description FROM academic_years WHERE ${where} ORDER BY ${sort} ${direction} LIMIT ? OFFSET ?`, [...values, size, (current - 1) * size]);
    const [[count]] = await db.promise().query(`SELECT COUNT(*) AS total FROM academic_years WHERE ${where}`, values);
    return { rows: rows.map(format), total: count.total, page: current, pageSize: size };
};
const overlaps = async (schoolId, startDate, endDate, excludeId = null, connection = db.promise()) => {
    const sql = `SELECT academic_year_id FROM academic_years WHERE school_id=? AND NOT (end_date < ? OR start_date > ?) ${excludeId ? "AND academic_year_id <> ?" : ""} LIMIT 1`;
    const [rows] = await connection.query(sql, excludeId ? [schoolId, startDate, endDate, excludeId] : [schoolId, startDate, endDate]);
    return Boolean(rows.length);
};
const create = async (schoolId, value) => {
    const [result] = await db.promise().query("INSERT INTO academic_years (school_id,academic_year,start_date,end_date,status,description,is_active) VALUES (?,?,?,?, 'DRAFT', ?, FALSE)", [schoolId, value.academic_year, value.start_date, value.end_date, value.description]);
    return getById(schoolId, result.insertId);
};
const updateDraft = async (schoolId, id, value) => {
    await db.promise().query("UPDATE academic_years SET academic_year=?,start_date=?,end_date=?,description=? WHERE school_id=? AND academic_year_id=? AND status='DRAFT'", [value.academic_year, value.start_date, value.end_date, value.description, schoolId, id]);
    return getById(schoolId, id);
};
const transition = async (schoolId, id, action) => {
    const connection = db.promise(); await connection.beginTransaction();
    try {
        const target = await getById(schoolId, id, connection);
        if (!target) { await connection.rollback(); return { error: "NOT_FOUND" }; }
        if (action === "activate") {
            if (target.status !== "DRAFT") { await connection.rollback(); return { error: "INVALID_STATUS" }; }
            const [activeRows] = await connection.query("SELECT academic_year_id,school_id,academic_year,start_date,end_date,status,description FROM academic_years WHERE school_id=? AND status='ACTIVE' FOR UPDATE", [schoolId]);
            const previous = format(activeRows[0]);
            if (previous) await connection.query("UPDATE academic_years SET status='CLOSED',is_active=FALSE WHERE academic_year_id=?", [previous.academic_year_id]);
            await connection.query("UPDATE academic_years SET status='ACTIVE',is_active=TRUE WHERE academic_year_id=?", [id]);
            const result = await getById(schoolId, id, connection);
            const closed = previous && await getById(schoolId, previous.academic_year_id, connection);
            await connection.commit(); return { result, previous, closed };
        }
        const expected = action === "close" ? "ACTIVE" : "DRAFT,CLOSED";
        if (!expected.split(",").includes(target.status)) { await connection.rollback(); return { error: "INVALID_STATUS" }; }
        const newStatus = action === "close" ? "CLOSED" : "ARCHIVED";
        await connection.query("UPDATE academic_years SET status=?,is_active=FALSE WHERE academic_year_id=?", [newStatus, id]);
        const result = await getById(schoolId, id, connection); await connection.commit(); return { result, previous: target };
    } catch (error) { await connection.rollback(); throw error; }
};
module.exports = { getById, list, overlaps, create, updateDraft, transition };
