import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const STATUS_COLORS = {
  Open: "bg-green-100 text-green-700",
  "In Progress": "bg-yellow-100 text-yellow-700",
  Closed: "bg-gray-200 text-gray-600",
};

const PRIORITY_COLORS = {
  Low: "bg-blue-100 text-blue-700",
  Medium: "bg-yellow-100 text-yellow-700",
  High: "bg-red-100 text-red-700",
};

export default function Home() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const delay = setTimeout(() => fetchTickets(), 300);
    return () => clearTimeout(delay);
  }, [search, status]);

  async function fetchTickets() {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (status !== "All") params.status = status;
      const res = await axios.get("/api/tickets", { params });
      setTickets(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">All Tickets</h1>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by name, email, ID, or description..."
          className="flex-1 border border-gray-300 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-400"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border border-gray-300 rounded px-4 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-purple-400"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option>All</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Closed</option>
        </select>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : tickets.length === 0 ? (
        <p className="text-gray-500">No tickets found.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg shadow">
          <table className="min-w-full bg-white">
            <thead className="bg-purple-700 text-white">
              <tr>
                {["Ticket ID", "Customer", "Subject", "Priority", "Status", "Created"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-sm font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tickets.map((t, i) => (
                <tr key={t.ticket_id} className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="px-4 py-3 text-purple-600 font-medium">
                    <Link to={`/tickets/${t.ticket_id}`} className="hover:underline">{t.ticket_id}</Link>
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="font-medium">{t.customer_name}</div>
                    <div className="text-gray-400 text-xs">{t.customer_email}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{t.subject}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${PRIORITY_COLORS[t.priority] || "bg-gray-100 text-gray-600"}`}>
                      {t.priority || "Medium"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${STATUS_COLORS[t.status]}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {new Date(t.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}