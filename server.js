
const express = require("express");
const cors = require("cors");
const session = require("express-session");
require("dotenv").config();

require("./config/db");

const app = express();

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));

app.use(express.json());

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60
    }
}));

// Check whether admin is logged in
function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.redirect("/login.html");
    }
    next();
}

// Protect the CRM dashboard
app.get("/", requireAuth, (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

app.get("/index.html", requireAuth, (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

// Serve frontend files
app.use(express.static("public", { index: false }));

// Authentication routes
app.use("/api/auth", require("./routes/auth"));

// Protect all lead APIs
function requireApiAuth(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ error: "Please log in first" });
    }
    next();
}

app.use("/api/leads", requireApiAuth, require("./routes/leads"));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
