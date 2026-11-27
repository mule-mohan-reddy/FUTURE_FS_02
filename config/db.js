
require("dotenv").config();

const mysql = require("mysql2");

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 4000),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    // Required for TiDB Cloud secure connections
    ssl: {
        minVersion: "TLSv1.2"
    }
});

db.connect((err) => {
    if (err) {
        console.error("Database connection failed!");
        console.error("Error code:", err.code);
        console.error("Error message:", err.message);
        return;
    }

    console.log("TiDB Database Connected Successfully!");
});

module.exports = db;
