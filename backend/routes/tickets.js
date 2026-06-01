const express = require("express");
const router = express.Router();
const db = require("../database");

function generateTicketId(callback) {
  db.get("SELECT COUNT(*) as count FROM tickets", (err, row) => {
    const num = String((row?.count || 0) + 1).padStart(3, "0");
    callback(`TKT-${num}`);
  });
}

router.post("/", (req, res) => {
  const { customer_name, customer_email, subject, description, priority } = req.body;
  if (!customer_name || !customer_email || !subject || !description) {
    return res.status(400).json({ error: "All fields are required." });
  }
  const ticketPriority = priority || "Medium";
  generateTicketId((ticket_id) => {
    db.run(
      `INSERT INTO tickets (ticket_id, customer_name, customer_email, subject, description, priority) VALUES (?, ?, ?, ?, ?, ?)`,
      [ticket_id, customer_name, customer_email, subject, description, ticketPriority],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });
        db.get("SELECT * FROM tickets WHERE ticket_id = ?", [ticket_id], (err, row) => {
          res.status(201).json({ ticket_id: row.ticket_id, created_at: row.created_at });
        });
      }
    );
  });
});

router.get("/", (req, res) => {
  const { status, search } = req.query;
  let query = "SELECT * FROM tickets WHERE 1=1";
  const params = [];
  if (status && status !== "All") { query += " AND status = ?"; params.push(status); }
  if (search) {
    query += " AND (customer_name LIKE ? OR customer_email LIKE ? OR ticket_id LIKE ? OR subject LIKE ? OR description LIKE ?)";
    const t = `%${search}%`;
    params.push(t, t, t, t, t);
  }
  query += " ORDER BY created_at DESC";
  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

router.get("/:ticket_id", (req, res) => {
  const { ticket_id } = req.params;
  db.get("SELECT * FROM tickets WHERE ticket_id = ?", [ticket_id], (err, ticket) => {
    if (!ticket) return res.status(404).json({ error: "Ticket not found." });
    db.all("SELECT * FROM notes WHERE ticket_id = ? ORDER BY created_at ASC", [ticket_id], (err, notes) => {
      res.json({ ...ticket, notes });
    });
  });
});

router.put("/:ticket_id", (req, res) => {
  const { ticket_id } = req.params;
  const { status, note, priority } = req.body;
  db.get("SELECT * FROM tickets WHERE ticket_id = ?", [ticket_id], (err, ticket) => {
    if (!ticket) return res.status(404).json({ error: "Ticket not found." });
    if (status || priority) {
      db.run(
        "UPDATE tickets SET status = COALESCE(?, status), priority = COALESCE(?, priority), updated_at = CURRENT_TIMESTAMP WHERE ticket_id = ?",
        [status || null, priority || null, ticket_id]
      );
    }
    if (note && note.trim()) {
      db.run("INSERT INTO notes (ticket_id, note_text) VALUES (?, ?)", [ticket_id, note.trim()]);
    }
    res.json({ success: true });
  });
});

router.get("/stats/summary", (req, res) => {
  db.all("SELECT status, priority, COUNT(*) as count FROM tickets GROUP BY status, priority", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const stats = {
      total: 0,
      open: 0,
      inProgress: 0,
      closed: 0,
      highPriority: 0,
      mediumPriority: 0,
      lowPriority: 0,
    };

    rows.forEach((row) => {
      stats.total += row.count;
      if (row.status === "Open") stats.open += row.count;
      if (row.status === "In Progress") stats.inProgress += row.count;
      if (row.status === "Closed") stats.closed += row.count;
      if (row.priority === "High") stats.highPriority += row.count;
      if (row.priority === "Medium") stats.mediumPriority += row.count;
      if (row.priority === "Low") stats.lowPriority += row.count;
    });

    res.json(stats);
  });
});
module.exports = router;