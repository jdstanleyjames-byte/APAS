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
const resolveTenant = require("./middleware/tenant.middleware");
const { requireAuth } = require("./middleware/auth.middleware");

const app = express();

// =============================
// CORS
// =============================

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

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

app.use("/api/students", studentLifecycleRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/grades", gradeRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/sections", sectionRoutes);
app.use("/api/v1/school", schoolRoutes);
app.use("/api/v1/audit-logs", auditRoutes);


// =============================
// Error Handler
// =============================

const errorHandler = require("./middleware/error.middleware");

app.use(errorHandler);


module.exports = app;
