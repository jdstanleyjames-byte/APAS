const db = require('../config/database');

const base = 'SELECT s.subject_id,s.school_id,s.subject_name,s.subject_code,s.subject_type,s.description,s.display_order,s.status,s.created_at,s.updated_at FROM subjects s';
const assignments = async (schoolId, subjectId, connection = db.promise()) => {
    const [rows] = await connection.query(`SELECT a.class_id,a.status,c.class_name,c.class_code,c.status AS class_status
        FROM subject_class_assignments a JOIN school_classes c ON c.class_id=a.class_id AND c.school_id=a.school_id
        WHERE a.school_id=? AND a.subject_id=? ORDER BY c.display_order,c.class_name`, [schoolId, subjectId]);
    return rows;
};
const hydrate = async (schoolId, row, connection) => row && ({ ...row, class_assignments: await assignments(schoolId, row.subject_id, connection) });
const get = async (schoolId, id, connection = db.promise()) => {
    const [rows] = await connection.query(`${base} WHERE s.school_id=? AND s.subject_id=?`, [schoolId, id]);
    return hydrate(schoolId, rows[0], connection);
};
const list = async (schoolId, { search = '', subject_type, status } = {}) => {
    const where = ['s.school_id=?']; const values = [schoolId];
    if (search) { where.push('(s.subject_name LIKE ? OR s.subject_code LIKE ?)'); values.push(`%${search}%`, `%${search}%`); }
    if (subject_type) { where.push('s.subject_type=?'); values.push(subject_type); }
    if (status) { where.push('s.status=?'); values.push(status); }
    const [rows] = await db.promise().query(`${base} WHERE ${where.join(' AND ')} ORDER BY s.display_order,s.subject_name`, values);
    return Promise.all(rows.map((row) => hydrate(schoolId, row)));
};
const activeClassIdsAreValid = async (schoolId, classIds, connection = db.promise()) => {
    const ids = [...new Set(classIds)];
    if (!ids.length) return true;
    const [rows] = await connection.query(`SELECT class_id FROM school_classes WHERE school_id=? AND status='ACTIVE' AND class_id IN (${ids.map(() => '?').join(',')})`, [schoolId, ...ids]);
    return rows.length === ids.length;
};
const syncAssignments = async (schoolId, subjectId, classIds, connection) => {
    const ids = [...new Set(classIds)];
    if (ids.length) await connection.query(`UPDATE subject_class_assignments SET status='ARCHIVED',unassigned_at=NOW() WHERE school_id=? AND subject_id=? AND status='ACTIVE' AND class_id NOT IN (${ids.map(() => '?').join(',')})`, [schoolId, subjectId, ...ids]);
    else await connection.query("UPDATE subject_class_assignments SET status='ARCHIVED',unassigned_at=NOW() WHERE school_id=? AND subject_id=? AND status='ACTIVE'", [schoolId, subjectId]);
    for (const classId of ids) await connection.query(`INSERT INTO subject_class_assignments(school_id,subject_id,class_id,status,assigned_at,unassigned_at) VALUES(?,?,?,'ACTIVE',NOW(),NULL)
        ON DUPLICATE KEY UPDATE status='ACTIVE',assigned_at=NOW(),unassigned_at=NULL`, [schoolId, subjectId, classId]);
};
const save = async (schoolId, data, id) => {
    const connection = db.promise(); await connection.beginTransaction();
    try {
        let subjectId = id;
        if (id) await connection.query("UPDATE subjects SET subject_name=?,subject_code=?,subject_type=?,description=?,display_order=? WHERE school_id=? AND subject_id=? AND status='ACTIVE'", [data.subject_name, data.subject_code, data.subject_type, data.description, data.display_order, schoolId, id]);
        else { const [result] = await connection.query('INSERT INTO subjects(school_id,subject_name,subject_code,subject_type,description,display_order) VALUES(?,?,?,?,?,?)', [schoolId, data.subject_name, data.subject_code, data.subject_type, data.description, data.display_order]); subjectId = result.insertId; }
        await syncAssignments(schoolId, subjectId, data.class_ids, connection); const row = await get(schoolId, subjectId, connection); await connection.commit(); return row;
    } catch (error) { await connection.rollback(); throw error; }
};
const setStatus = async (schoolId, id, status) => {
    const connection = db.promise(); const before = await get(schoolId, id, connection); if (!before) return null;
    await connection.query('UPDATE subjects SET status=? WHERE school_id=? AND subject_id=?', [status, schoolId, id]);
    return { before, after: await get(schoolId, id, connection) };
};
module.exports = { list, get, activeClassIdsAreValid, save, setStatus };
