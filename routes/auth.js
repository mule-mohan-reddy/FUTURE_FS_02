
const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const db = require("../config/db");

// Admin login
router.post("/login", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            error: "Username and password are required"
        });
    }

    db.query(
        "SELECT * FROM users WHERE username = ?",
        [username],
        async (err, results) => {
            if (err) {
                return res.status(500).json({
                    error: "Database error"
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    error: "Invalid username or password"
                });
            }

            const user = results[0];

            const validPassword = await bcrypt.compare(
                password,
                user.password_hash
            );

            if (!validPassword) {
                return res.status(401).json({
                    error: "Invalid username or password"
                });
            }

            req.session.userId = user.id;

            res.json({
                message: "Admin login successful"
            });
        }
    );
});

// Admin logout
router.post("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                error: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logged out successfully"
        });
    });
});

module.exports = router;
