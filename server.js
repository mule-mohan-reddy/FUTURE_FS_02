
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const session = require("express-session");
const path = require("path");

const app = express();

// ==========================================
// 1. TRUST RENDER PROXY
// ==========================================

app.set("trust proxy", 1);

// ==========================================
// 2. MIDDLEWARE
// ==========================================

app.use(cors({
    origin: true,
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// 3. SESSION CONFIGURATION
// ==========================================

app.use(session({
    name: "crm.sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// ==========================================
// 4. AUTHENTICATION MIDDLEWARE
// ==========================================

function requireAuth(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.redirect("/login.html");
    }

    next();
}

// ==========================================
// 5. AUTHENTICATION ROUTES
// ==========================================

app.use("/api/auth", require("./routes/auth"));

// ==========================================
// 6. PROTECTED CRM DASHBOARD
// ==========================================

app.get("/", requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/index.html", requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ==========================================
// 7. FRONTEND STATIC FILES
// ==========================================

app.use(express.static(path.join(__dirname, "public"), {
    index: false
}));

// ==========================================
// 8. PROTECT LEAD APIs
// ==========================================

function requireApiAuth(req, res, next) {
    if (!req.session || !req.session.userId) {
        return res.status(401).json({
            error: "Please log in first"
        });
    }

    next();
}

app.use("/api/leads", requireApiAuth, require("./routes/leads"));

// ==========================================
// 9. HEALTH CHECK
// ==========================================

app.get("/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        message: "CRM server is running"
    });
});

// ==========================================
// 10. START SERVER
// ==========================================

const PORT = process.env.PORT || 10000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
