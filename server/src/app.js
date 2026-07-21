const express = require("express");
const cors = require("cors");
const homeRoutes = require("./routes/home.routes");
const studentRoutes = require("./routes/student.routes");
const boardRoutes = require("./routes/board.routes");
const gradeRoutes = require("./routes/grade.routes");
const settingsRoutes = require("./routes/settings.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const sectionRoutes = require("./routes/section.routes");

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

// =============================
// Routes
// =============================

// Routes

app.use("/api", homeRoutes);

app.use("/api/students", studentRoutes);
app.use("/api/boards", boardRoutes);
app.use("/api/grades", gradeRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/sections", sectionRoutes);


// =============================
// Error Handler
// =============================

const errorHandler = require("./middleware/error.middleware");

app.use(errorHandler);


module.exports = app;