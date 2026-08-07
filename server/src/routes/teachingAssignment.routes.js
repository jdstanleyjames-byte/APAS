const router = require("express").Router();
const db = require("../config/database");
const { requireAuth, requirePermission } = require("../middleware/auth.middleware");
const audit = require("../services/audit.service");
const out = require("../utils/response");

router.use(requireAuth);

const base = `SELECT a.*, CONCAT(st.first_name,' ',st.last_name) teacher_name, sub.subject_name,
  c.class_name, y.academic_year, cs.section_name
  FROM teacher_teaching_assignments a
  JOIN staff st ON st.staff_id=a.staff_id
  JOIN subjects sub ON sub.subject_id=a.subject_id
  JOIN school_classes c ON c.class_id=a.class_id
  JOIN academic_years y ON y.academic_year_id=a.academic_year_id
  LEFT JOIN class_sections cs ON cs.section_id=a.section_id`;

const numberId = (value) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
};

const idList = (value, label) => {
  if (!Array.isArray(value)) throw new Error(`${label} must be an array.`);
  const ids = [...new Set(value.map(numberId))];
  if (ids.includes(null)) throw new Error(`${label} contains an invalid identifier.`);
  return ids;
};

const one = async (connection, schoolId, assignmentId) => {
  const [rows] = await connection.query(`${base} WHERE a.school_id=? AND a.assignment_id=?`, [schoolId, assignmentId]);
  return rows[0] || null;
};

const queryOne = async (connection, sql, values) => {
  const [rows] = await connection.query(sql, values);
  return rows[0] || null;
};

const ensureReferences = async (connection, schoolId, item, rowNumber) => {
  const invalid = (message) => { throw new Error(`Row ${rowNumber}: ${message}`); };
  const year = await queryOne(connection, "SELECT academic_year_id FROM academic_years WHERE school_id=? AND academic_year_id=?", [schoolId, item.academic_year_id]);
  if (!year) invalid("Academic Year is unavailable for this school.");
  const teacher = await queryOne(connection, "SELECT staff_id FROM staff WHERE school_id=? AND staff_id=? AND employment_status='ACTIVE'", [schoolId, item.staff_id]);
  if (!teacher) invalid("Teacher must be an active staff member in this school.");
  const subject = await queryOne(connection, "SELECT subject_id FROM subjects WHERE school_id=? AND subject_id=? AND status='ACTIVE'", [schoolId, item.subject_id]);
  if (!subject) invalid("Subject must be active and belong to this school.");
  const classRow = await queryOne(connection, "SELECT class_id FROM school_classes WHERE school_id=? AND class_id=? AND status='ACTIVE'", [schoolId, item.class_id]);
  if (!classRow) invalid("Class must be active and belong to this school.");
  if (item.section_id) {
    const section = await queryOne(connection, "SELECT section_id FROM class_sections WHERE school_id=? AND section_id=? AND class_id=? AND academic_year_id=? AND status='ACTIVE'", [schoolId, item.section_id, item.class_id, item.academic_year_id]);
    if (!section) invalid("Section must be active and belong to the selected Class and Academic Year.");
  }
};

const expandBulk = (body) => {
  const academicYearId = numberId(body.academic_year_id);
  const staffId = numberId(body.staff_id);
  if (!academicYearId || !staffId) throw new Error("Academic Year and Teacher are required.");
  if (!Array.isArray(body.assignment_groups) || !body.assignment_groups.length) throw new Error("Add at least one Subject assignment row.");

  const combinations = new Map();
  body.assignment_groups.forEach((group, index) => {
    const rowNumber = index + 1;
    const subjectId = numberId(group?.subject_id);
    if (!subjectId) throw new Error(`Row ${rowNumber}: Subject is required.`);
    const classIds = idList(group?.class_ids, `Row ${rowNumber} Classes`);
    const sectionIds = idList(group?.section_ids || [], `Row ${rowNumber} Sections`);
    if (!classIds.length) throw new Error(`Row ${rowNumber}: Select at least one Class.`);
    const sectionClassIds = group?.section_class_ids && typeof group.section_class_ids === "object" ? group.section_class_ids : {};
    const sectionsByClass = new Map();
    sectionIds.forEach((sectionId) => {
      const classId = numberId(sectionClassIds[sectionId]);
      if (!classId || !classIds.includes(classId)) throw new Error(`Row ${rowNumber}: Each Section must belong to one selected Class.`);
      if (!sectionsByClass.has(classId)) sectionsByClass.set(classId, []);
      sectionsByClass.get(classId).push(sectionId);
    });
    classIds.forEach((classId) => {
      const selectedSections = sectionsByClass.get(classId) || [];
      // A selected section creates a precise mapping. A class without a selected
      // section remains class-wide; this avoids accidental broad + precise pairs.
      const targets = selectedSections.length ? selectedSections : [null];
      targets.forEach((sectionId) => {
        const key = [subjectId, classId, sectionId || "class-wide"].join(":");
        combinations.set(key, { academic_year_id: academicYearId, staff_id: staffId, subject_id: subjectId, class_id: classId, section_id: sectionId, rowNumber });
      });
    });
  });
  return [...combinations.values()];
};

const log = async (connection, req, action, entityId, beforeData, afterData) => {
  await connection.query(
    `INSERT INTO audit_logs(school_id,actor_user_id,action,entity_type,entity_id,before_data,after_data,ip_address)
     VALUES(?,?,?,?,?,?,?,?)`,
    [req.tenant.school_id, req.auth.user_id, action, "teaching_assignment", String(entityId), beforeData ? JSON.stringify(beforeData) : null, afterData ? JSON.stringify(afterData) : null, req.ip]
  );
};

router.get("/", requirePermission("teaching_assignment.read"), async (req, res) => {
  try {
    const where = ["a.school_id=?"];
    const values = [req.tenant.school_id];
    for (const key of ["academic_year_id", "staff_id", "subject_id", "class_id", "section_id", "status"]) {
      if (req.query[key]) { where.push(`a.${key}=?`); values.push(req.query[key]); }
    }
    if (req.query.search) {
      where.push("(st.first_name LIKE ? OR st.last_name LIKE ? OR sub.subject_name LIKE ? OR c.class_name LIKE ? OR cs.section_name LIKE ?)");
      values.push(...Array(5).fill(`%${req.query.search}%`));
    }
    const [rows] = await db.promise().query(`${base} WHERE ${where.join(" AND ")} ORDER BY a.created_at DESC`, values);
    out(res, 200, true, "Teaching assignments fetched", rows);
  } catch { out(res, 500, false, "Unable to load teaching assignments", null); }
});

router.get("/eligible", requirePermission("teaching_assignment.read"), async (req, res) => {
  const body = req.query || {};
  try {
    const [rows] = await db.promise().query(`${base} WHERE a.school_id=? AND a.status='ACTIVE' AND a.academic_year_id=? AND a.subject_id=? AND a.class_id=? AND st.employment_status='ACTIVE' AND (a.section_id IS NULL OR a.section_id=?)`, [req.tenant.school_id, body.academic_year_id, body.subject_id, body.class_id, body.section_id || null]);
    out(res, 200, true, "Eligible teachers fetched", rows);
  } catch { out(res, 500, false, "Unable to load eligible teachers", null); }
});

const saveSingle = async (req, res) => {
  const connection = db.promise();
  const schoolId = req.tenant.school_id;
  const body = req.body || {};
  const item = { academic_year_id: numberId(body.academic_year_id), staff_id: numberId(body.staff_id), subject_id: numberId(body.subject_id), class_id: numberId(body.class_id), section_id: body.section_id ? numberId(body.section_id) : null };
  if (Object.values(item).slice(0, 4).includes(null) || (body.section_id && !item.section_id)) return out(res, 400, false, "Academic Year, Teacher, Subject, and Class are required.", null);
  try {
    await ensureReferences(connection, schoolId, item, 1);
    const before = req.params.id && await one(connection, schoolId, req.params.id);
    if (req.params.id && !before) return out(res, 404, false, "Teaching assignment not found", null);
    if (before?.status === "ARCHIVED") return out(res, 409, false, "Restore the assignment before editing", null);
    let id = req.params.id;
    if (id) await connection.query("UPDATE teacher_teaching_assignments SET staff_id=?,subject_id=?,class_id=?,section_id=?,academic_year_id=?,effective_start=?,effective_end=? WHERE school_id=? AND assignment_id=?", [item.staff_id, item.subject_id, item.class_id, item.section_id, item.academic_year_id, body.effective_start || null, body.effective_end || null, schoolId, id]);
    else { const [result] = await connection.query("INSERT INTO teacher_teaching_assignments(school_id,staff_id,subject_id,class_id,section_id,academic_year_id,effective_start,effective_end) VALUES(?,?,?,?,?,?,?,?)", [schoolId, item.staff_id, item.subject_id, item.class_id, item.section_id, item.academic_year_id, body.effective_start || null, body.effective_end || null]); id = result.insertId; }
    const after = await one(connection, schoolId, id);
    await log(connection, req, `teaching_assignment.${before ? "updated" : "created"}`, id, before, after);
    out(res, before ? 200 : 201, true, "Teaching assignment saved", after);
  } catch (error) { out(res, error.code === "ER_DUP_ENTRY" ? 409 : 400, false, error.code === "ER_DUP_ENTRY" ? "This teaching assignment already exists" : error.message, null); }
};

router.post("/", requirePermission("teaching_assignment.manage"), saveSingle);

const bulkSave = async (req, res, replaceActive) => {
  let assignments;
  try { assignments = expandBulk(req.body || {}); } catch (error) { return out(res, 400, false, error.message, null); }
  const connection = db.promise();
  const schoolId = req.tenant.school_id;
  try {
    await connection.beginTransaction();
    for (const item of assignments) await ensureReferences(connection, schoolId, item, item.rowNumber);
    const [existing] = await connection.query("SELECT * FROM teacher_teaching_assignments WHERE school_id=? AND staff_id=? AND academic_year_id=?", [schoolId, assignments[0].staff_id, assignments[0].academic_year_id]);
    const existingByKey = new Map(existing.map((item) => [[item.subject_id, item.class_id, item.section_id || "class-wide"].join(":"), item]));
    const selectedKeys = new Set(assignments.map((item) => [item.subject_id, item.class_id, item.section_id || "class-wide"].join(":")));
    const summary = { created: 0, restored: 0, already_existed: 0, archived: 0, assignments: [] };
    for (const item of assignments) {
      const key = [item.subject_id, item.class_id, item.section_id || "class-wide"].join(":");
      const previous = existingByKey.get(key);
      let id;
      if (!previous) {
        const [result] = await connection.query("INSERT INTO teacher_teaching_assignments(school_id,staff_id,subject_id,class_id,section_id,academic_year_id,status) VALUES(?,?,?,?,?,?,'ACTIVE')", [schoolId, item.staff_id, item.subject_id, item.class_id, item.section_id, item.academic_year_id]);
        id = result.insertId; summary.created += 1;
        await log(connection, req, "teaching_assignment.bulk_created", id, null, item);
      } else if (previous.status === "ARCHIVED") {
        await connection.query("UPDATE teacher_teaching_assignments SET status='ACTIVE',archived_at=NULL WHERE school_id=? AND assignment_id=?", [schoolId, previous.assignment_id]);
        id = previous.assignment_id; summary.restored += 1;
        await log(connection, req, "teaching_assignment.bulk_restored", id, previous, item);
      } else { id = previous.assignment_id; summary.already_existed += 1; }
      summary.assignments.push(await one(connection, schoolId, id));
    }
    if (replaceActive) {
      for (const previous of existing.filter((item) => item.status === "ACTIVE")) {
        const key = [previous.subject_id, previous.class_id, previous.section_id || "class-wide"].join(":");
        if (!selectedKeys.has(key)) {
          await connection.query("UPDATE teacher_teaching_assignments SET status='ARCHIVED', archived_at=NOW() WHERE school_id=? AND assignment_id=?", [schoolId, previous.assignment_id]);
          summary.archived += 1;
          await log(connection, req, "teaching_assignment.bulk_archived", previous.assignment_id, previous, { ...previous, status: "ARCHIVED" });
        }
      }
    }
    await connection.commit();
    const message = `${summary.created} assignments created, ${summary.restored} restored, ${summary.already_existed} already existed${replaceActive ? `, ${summary.archived} archived` : ""}.`;
    out(res, 200, true, message, summary);
  } catch (error) {
    await connection.rollback();
    out(res, error.code === "ER_DUP_ENTRY" ? 409 : 400, false, error.code === "ER_DUP_ENTRY" ? "A duplicate assignment was supplied." : error.message || "Unable to save assignments", null);
  }
};

router.post("/bulk", requirePermission("teaching_assignment.manage"), (req, res) => bulkSave(req, res, false));
router.put("/bulk", requirePermission("teaching_assignment.manage"), (req, res) => bulkSave(req, res, true));
router.put("/:id", requirePermission("teaching_assignment.manage"), saveSingle);

for (const [path, status] of [["archive", "ARCHIVED"], ["restore", "ACTIVE"]]) {
  router.post(`/:id/${path}`, requirePermission("teaching_assignment.manage"), async (req, res) => {
    const connection = db.promise();
    try {
      const before = await one(connection, req.tenant.school_id, req.params.id);
      if (!before) return out(res, 404, false, "Teaching assignment not found", null);
      if (before.status === status) return out(res, 409, false, `Teaching assignment is already ${status.toLowerCase()}.`, null);
      await connection.query("UPDATE teacher_teaching_assignments SET status=?, archived_at=? WHERE school_id=? AND assignment_id=?", [status, status === "ARCHIVED" ? new Date() : null, req.tenant.school_id, req.params.id]);
      const after = await one(connection, req.tenant.school_id, req.params.id);
      await log(connection, req, `teaching_assignment.${path}d`, req.params.id, before, after);
      out(res, 200, true, `Teaching assignment ${path}d`, after);
    } catch { out(res, 500, false, "Unable to update teaching assignment", null); }
  });
}

module.exports = router;
