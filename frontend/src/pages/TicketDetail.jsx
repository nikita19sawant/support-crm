import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

const STATUSES = ["Open", "In Progress", "Closed"];
const STATUS_COLORS = {
  Open: "bg-green-100 text-green-700",
  "In Progress": "bg-yellow-100 text-yellow-700",
  Closed: "bg-gray-200 text-gray-600",
};

export default function TicketDetail() {
  const { ticket_id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [status, setStatus] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => { fetchTicket(); }, []);

  async function fetchTicket() {
    const res = await axios.get(`/api/tickets/${ticket_id}`);
    setTicket(res.data);
    setStatus(res.data.status);
  }

  async function handleUpdate() {
    setSaving(true);
    setMsg("");
    try {
      await axios.put(`/api/tickets/${ticket_id}`, { status, note });
      setNote("");
      setMsg("Updated successfully!");
      fetchTicket();
    } catch (err) {
      setMsg("Update failed.");
    }
    setSaving(false);
  }

  if (!ticket) return <p className="text-gray-500">Loading...</p>;

  return (
    <div className="max-w-2xl mx-auto">
      <Link to="/" className="text-blue-600 text-sm hover:underline">← Back to all tickets</Link>
      <div className="bg-white rounded-lg shadow p-6 mt-4 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs text-gray-400 font-mono">{ticket.ticket_id}</p>
            <h1 className="text-xl font-bold text-gray-800 mt-1">{ticket.subject}</h1>
          </div>
          <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_COLORS[ticket.status]}`}>
            {ticket.status}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">Customer:</span> <span className="font-medium">{ticket.customer_name}</span></div>
          <div><span className="text-gray-500">Email:</span> <span className="font-medium">{ticket.customer_email}</span></div>
          <div><span className="text-gray-500">Created:</span> {new Date(ticket.created_at).toLocaleString()}</div>
          <div><span className="text-gray-500">Updated:</span> {new Date(ticket.updated_at).toLocaleString()}</div>
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-1">Description</p>
          <p className="text-gray-700 bg-gray-50 rounded p-3">{ticket.description}</p>
        </div>
        {ticket.notes?.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-gray-600 mb-2">Notes</p>
            <div className="space-y-2">
              {ticket.notes.map((n) => (
                <div key={n.id} className="bg-blue-50 rounded p-3 text-sm">
                  <p>{n.note_text}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(n.created_at).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="border-t pt-4 space-y-3">
          <p className="text-sm font-semibold text-gray-700">Update Ticket</p>
          <div>
            <label className="text-xs text-gray-500">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-400">
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500">Add Note</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3}
              placeholder="Add a note or comment..."
              className="w-full border border-gray-300 rounded px-3 py-2 mt-1 focus:outline-none focus:ring-2 focus:ring-blue-400" />
          </div>
          {msg && <p className="text-sm text-green-600">{msg}</p>}
          <button onClick={handleUpdate} disabled={saving}
            className="bg-blue-700 text-white px-6 py-2 rounded font-semibold hover:bg-blue-800 transition disabled:opacity-50">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}