const express = require("express");
const cors = require("cors");
const session = require("express-session");
const path = require("path");

const app = express();

// Render runs behind a proxy (needed for secure session cookies)
app.set("trust proxy", 1);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration - only once
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 1000 * 60 * 60
        }
    })
);

// Serve frontend files
app.use(express.static(path.join(__dirname, "public"), {
    index: false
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
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/index.html", requireAuth, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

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

app.use(
    "/api/leads",
    requireApiAuth,
    require("./routes/leads")
);

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(Server running on port ${PORT});
});