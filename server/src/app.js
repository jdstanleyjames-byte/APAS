const express = require("express");
const cors = require("cors");
const homeRoutes = require("./routes/home.routes");
const studentRoutes = require("./routes/student.routes");
const boardRoutes = require("./routes/board.routes");
const gradeRoutes = require("./routes/grade.routes");
const settingsRoutes = require("./routes/settings.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const sectionRoutes = require("./routes/section.routes");
const studentLifecycleRoutes = require("./routes/studentLifecycle.routes");
const schoolRoutes = require("./routes/school.routes");
const auditRoutes = require("./routes/audit.routes");
const authRoutes = require("./routes/auth.routes");
const academicYearRoutes = require("./routes/academicYear.routes");
const classSectionRoutes = require("./routes/classSection.routes");
const subjectRoutes = require("./routes/subject.routes");
const departmentRoutes = require("./routes/department.routes");
const timetablePeriodRoutes = require("./routes/timetablePeriod.routes");
const staffRoutes = require("./routes/staff.routes");
const admissionRoutes = require("./routes/admission.routes");
const timetableBuilderRoutes = require("./routes/timetableBuilder.routes");
const teachingAssignmentRoutes = require("./routes/teachingAssignment.routes");
const classTeacherRoutes = require("./routes/classTeacher.routes");
const substitutionRoutes = require("./routes/substitution.routes");
const studentEnrollmentRoutes = require("./routes/studentEnrollment.routes");
const studentIdentifierAgeRoutes = require("./routes/studentIdentifierAge.routes");
const resolveTenant = require("./middleware/tenant.middleware");
const { requireAuth } = require("./middleware/auth.middleware");
const { requireCsrf } = require("./middleware/csrf.middleware");

const app = express();

// =============================
// CORS
// =============================

const allowedOrigins = (process.env.APAS_WEB_ORIGIN || "http://localhost:5173").split(",").map((origin) => origin.trim()).filter(Boolean);
app.set("trust proxy", process.env.APAS_TRUST_PROXY === "true");
app.use(cors({ origin(origin, callback) { return callback(null, !origin || allowedOrigins.includes(origin)); }, credentials: true }));

// =============================
// Middleware
// =============================

// Parse JSON request body
app.use(express.json());

// Parse URL Encoded Forms
app.use(express.urlencoded({ extended: true }));
app.use(resolveTenant);

// =============================
// Routes
// =============================

// Routes

app.use("/api", homeRoutes);
app.use("/api/v1/auth", authRoutes);
app.use(requireAuth);
app.use(requireCsrf);

app.use("/api/students", studentEnrollmentRoutes);
app.use("/api", studentIdentifierAgeRoutes);
app.use("/api/students", studentLifecycleRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/grades", gradeRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/sections", sectionRoutes);
app.use("/api/academic-years", academicYearRoutes);
app.use("/api/structure", classSectionRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/departments", departmentRoutes);
app.use("/api/timetable-periods", timetablePeriodRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/admissions", admissionRoutes);
app.use("/api/timetable-builder", timetableBuilderRoutes);
app.use("/api/teaching-assignments", teachingAssignmentRoutes);
app.use("/api/class-teachers", classTeacherRoutes);
app.use("/api/substitutions", substitutionRoutes);
app.use("/api/v1/school", schoolRoutes);
app.use("/api/v1/audit-logs", auditRoutes);


// =============================
// Error Handler
// =============================

const errorHandler = require("./middleware/error.middleware");

app.use(errorHandler);


module.exports = app;
