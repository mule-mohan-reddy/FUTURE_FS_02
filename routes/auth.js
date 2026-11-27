
const express = require("express");
const bcrypt = require("bcryptjs");

const router = express.Router();
const db = require("../config/db");

// ==========================================
// ADMIN LOGIN
// ==========================================

router.post("/login", (req, res) => {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
        return res.status(400).json({
            error: "Username and password are required"
        });
    }

    // Find admin user in database
    db.query(
        "SELECT * FROM users WHERE username = ? LIMIT 1",
        [username],
        async (err, results) => {

            // Database error
            if (err) {
                console.error("LOGIN SQL ERROR:", err);

                return res.status(500).json({
                    error: "Database error"
                });
            }

            // User not found
            if (!results || results.length === 0) {
                return res.status(401).json({
                    error: "Invalid username or password"
                });
            }

            try {
                const user = results[0];

                // Verify password
                const validPassword = await bcrypt.compare(
                    password,
                    user.password_hash
                );

                if (!validPassword) {
                    return res.status(401).json({
                        error: "Invalid username or password"
                    });
                }

                // Create login session
                req.session.userId = user.id;

                // Wait until session is saved
                req.session.save((sessionError) => {

                    if (sessionError) {
                        console.error(
                            "SESSION SAVE ERROR:",
                            sessionError
                        );

                        return res.status(500).json({
                            error: "Unable to create login session"
                        });
                    }

                    return res.status(200).json({
                        message: "Admin login successful"
                    });
                });

            } catch (error) {
                console.error(
                    "PASSWORD VERIFICATION ERROR:",
                    error
                );

                return res.status(500).json({
                    error: "Authentication error"
                });
            }
        }
    );
});


// ==========================================
// ADMIN LOGOUT
// ==========================================

router.post("/logout", (req, res) => {

    req.session.destroy((err) => {

        if (err) {
            console.error("LOGOUT ERROR:", err);

            return res.status(500).json({
                error: "Logout failed"
            });
        }

        res.clearCookie("connect.sid", {
            path: "/",
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax"
        });

        return res.status(200).json({
            message: "Logged out successfully"
        });
    });
});

module.exports = router;
