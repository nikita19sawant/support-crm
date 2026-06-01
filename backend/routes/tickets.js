const express = require("express");
const router = express.Router();
const db = require("../database");

function generateTicketId() {
  const row = db.prepare("SELECT COUNT(*) as count FROM tickets").get();
  const num = String((row?.count || 0) + 1).padStart(3, "0");
  return `TKT-${num}`;
}

router.post("/", (req, res) => {
  const { customer_name, customer_email, subject, description, priority, assigned_to } = req.body;
  if (!customer_name || !customer_email || !subject || !description) {
    return res.status(400).json({ error: "All fields are required." });
  }
  try {
    const ticket_id = generateTicketId();
    db.prepare(
      `INSERT INTO tickets (ticket_id, customer_name, customer_email, subject, description, priority, assigned_to) VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(ticket_id, customer_name, customer_email, subject, description, priority || "Medium", assigned_to || "Unassigned");
    const ticket = db.prepare("SELECT * FROM tickets WHERE ticket_id = ?").get(ticket_id);
    res.status(201).json({ ticket_id: ticket.ticket_id, created_at: ticket.created_at });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/stats/summary", (req, res) => {
  try {
    const rows = db.prepare("SELECT status, priority, COUNT(*) as count FROM tickets GROUP BY status, priority").all();
    const stats = { total: 0, open: 0, inProgress: 0, closed: 0, highPriority: 0, mediumPriority: 0, lowPriority: 0 };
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
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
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
  try {
    const rows = db.prepare(query).all(...params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:ticket_id", (req, res) => {
  try {
    const ticket = db.prepare("SELECT * FROM tickets WHERE ticket_id = ?").get(req.params.ticket_id);
    if (!ticket) return res.status(404).json({ error: "Ticket not found." });
    const notes = db.prepare("SELECT * FROM notes WHERE ticket_id = ? ORDER BY created_at ASC").all(req.params.ticket_id);
    res.json({ ...ticket, notes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:ticket_id", (req, res) => {
  const { ticket_id } = req.params;
  const { status, note, priority, assigned_to } = req.body;
  try {
    const ticket = db.prepare("SELECT * FROM tickets WHERE ticket_id = ?").get(ticket_id);
    if (!ticket) return res.status(404).json({ error: "Ticket not found." });
    db.prepare(
      `UPDATE tickets SET status = COALESCE(?, status), priority = COALESCE(?, priority), assigned_to = COALESCE(?, assigned_to), updated_at = CURRENT_TIMESTAMP WHERE ticket_id = ?`
    ).run(status || null, priority || null, assigned_to || null, ticket_id);
    if (note && note.trim()) {
      db.prepare("INSERT INTO notes (ticket_id, note_text) VALUES (?, ?)").run(ticket_id, note.trim());
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;