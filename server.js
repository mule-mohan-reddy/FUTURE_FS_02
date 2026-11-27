
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const session = require("express-session");

const app = express();

// Middleware
app.use(cors({
    origin: true,
    credentials: true
}));

app.use(express.json());

// Session configuration - keep only ONE session
app.use(session({
    secret: process.env.SESSION_SECRET || "temporary-development-secret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Check whether admin is logged in
function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.redirect("/login.html");
    }
    next();
}

// Protect CRM dashboard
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
        return res.status(401).json({
            error: "Please log in first"
        });
    }
    next();
}

app.use("/api/leads", requireApiAuth, require("./routes/leads"));

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
