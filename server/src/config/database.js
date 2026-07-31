const mysql = require("mysql2");

const connection = mysql.createConnection({
    host: process.env.APAS_DB_HOST || "localhost",
    user: process.env.APAS_DB_USER || "root",
    password: process.env.APAS_DB_PASSWORD || "",
    database: process.env.APAS_DB_NAME || "apas_db"
});

connection.connect((err) => {
    if (err) {
        console.log("Database connection failed ❌");
        console.log(err);
        return;
    }

    console.log("MySQL Connected Successfully ✅");
});

module.exports = connection;
