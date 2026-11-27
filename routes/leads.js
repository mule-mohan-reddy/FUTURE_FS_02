
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// ==========================================
// 1. GET ALL LEADS
// ==========================================

router.get("/", (req, res) => {
    const sql = "SELECT * FROM leads ORDER BY id DESC";

    db.query(sql, (err, results) => {
        if (err) {
            console.error("FETCH LEADS ERROR:", err);
            return res.status(500).json({
                error: "Unable to fetch leads"
            });
        }

        res.json(results);
    });
});

// ==========================================
// 2. ADD NEW LEAD
// ==========================================

router.post("/", (req, res) => {
    const { name, email, source, notes, follow_up_date } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            error: "Name and email are required"
        });
    }

    const sql = `
        INSERT INTO leads
        (name, email, source, notes, follow_up_date)
        VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
        name,
        email,
        source || null,
        notes || null,
        follow_up_date || null
    ];

    db.query(sql, values, (err, result) => {
        if (err) {
            console.error("ADD LEAD DATABASE ERROR:", err);

            return res.status(500).json({
                error: "Unable to add lead",
                details: err.code || err.message
            });
        }

        console.log("Lead added successfully. ID:", result.insertId);

        res.status(201).json({
            message: "Lead added successfully",
            id: result.insertId
        });
    });
});

// ==========================================
// 3. UPDATE LEAD STATUS
// ==========================================

router.put("/:id", (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = ["new", "contacted", "converted"];

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid lead ID"
        });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            error: "Invalid status"
        });
    }

    const sql = "UPDATE leads SET status = ? WHERE id = ?";

    db.query(sql, [status, id], (err, result) => {
        if (err) {
            console.error("UPDATE LEAD ERROR:", err);

            return res.status(500).json({
                error: "Unable to update lead"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: "Lead not found"
            });
        }

        res.json({
            message: "Lead status updated successfully"
        });
    });
});

// ==========================================
// 4. DELETE LEAD
// ==========================================

router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Invalid lead ID"
        });
    }

    const sql = "DELETE FROM leads WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error("DELETE LEAD ERROR:", err);

            return res.status(500).json({
                error: "Unable to delete lead"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: "Lead not found"
            });
        }

        res.json({
            message: "Lead deleted successfully"
        });
    });
});

module.exports = router;
