
const express = require("express");
const router = express.Router();
const db = require("../config/db");

// 1. Get all leads
router.get("/", (req, res) => {
    db.query("SELECT * FROM leads ORDER BY id DESC", (err, results) => {
        if (err) {
            return res.status(500).json({ error: "Unable to fetch leads" });
        }
        res.json(results);
    });
});

// 2. Add a new lead
router.post("/", (req, res) => {
    const { name, email, source, notes, follow_up_date } = req.body;

    if (!name || !email) {
        return res.status(400).json({
            error: "Name and email are required"
        });
    }

    const sql = `
        INSERT INTO leads (name, email, source, notes, follow_up_date)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, email, source || null, notes || null, follow_up_date || null],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: "Unable to add lead" });
            }

            res.status(201).json({
                message: "Lead added successfully",
                id: result.insertId
            });
        }
    );
});

// 3. Update lead status
router.put("/:id", (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = ["new", "contacted", "converted"];

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid lead ID" });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
    }

    const sql = "UPDATE leads SET status = ? WHERE id = ?";

    db.query(sql, [status, id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: "Unable to update lead" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Lead not found" });
        }

        res.json({ message: "Lead status updated successfully" });
    });
});

// 4. Delete a lead
router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid lead ID" });
    }

    const sql = "DELETE FROM leads WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: "Unable to delete lead" });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: "Lead not found" });
        }

        res.json({ message: "Lead deleted successfully" });
    });
});

module.exports = router;
