const express = require("express");

const homeRoutes = require("./routes/home.routes");
const studentRoutes = require("./routes/student.routes");
const boardRoutes = require("./routes/board.routes");
const gradeRoutes = require("./routes/grade.routes");
const settingsRoutes = require("./routes/settings.routes");
const dashboardRoutes = require("./routes/dashboard.routes");

const app = express();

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

app.use("/", homeRoutes);

app.use("/students", studentRoutes);
app.use("/boards", boardRoutes);
app.use("/grades", gradeRoutes);
app.use("/settings", settingsRoutes);
app.use("/api/dashboard", dashboardRoutes);

// =============================
// Error Handler
// =============================

const errorHandler = require("./middleware/error.middleware");

app.use(errorHandler);


module.exports = app;