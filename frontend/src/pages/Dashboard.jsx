import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      const res = await axios.get("/api/tickets/stats/summary");
      setStats(res.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  if (loading) return <p className="text-gray-500">Loading...</p>;

  const cards = [
    { label: "Total Tickets", value: stats.total, color: "bg-purple-100 text-purple-700 border-purple-200" },
    { label: "Open", value: stats.open, color: "bg-green-100 text-green-700 border-green-200" },
    { label: "In Progress", value: stats.inProgress, color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
    { label: "Closed", value: stats.closed, color: "bg-gray-100 text-gray-600 border-gray-200" },
    { label: "High Priority", value: stats.highPriority, color: "bg-red-100 text-red-700 border-red-200" },
    { label: "Medium Priority", value: stats.mediumPriority, color: "bg-orange-100 text-orange-700 border-orange-200" },
    { label: "Low Priority", value: stats.lowPriority, color: "bg-blue-100 text-blue-700 border-blue-200" },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800 text-center">Dashboard</h1>
        <Link to="/" className="text-purple-600 text-sm hover:underline">← View All Tickets</Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
        {cards.map((card) => (
          <div key={card.label} className={`rounded-lg border p-5 flex flex-col items-center justify-center ${card.color}`}>
            <p className="text-4xl font-bold mb-1">{card.value}</p>
            <p className="text-sm font-medium text-center">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Progress Bars */}
      <div className="bg-white rounded-lg shadow p-6 space-y-5">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Ticket Overview</h2>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Open</span>
            <span className="text-gray-500">{stats.total ? Math.round((stats.open / stats.total) * 100) : 0}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3">
            <div className="bg-green-500 h-3 rounded-full transition-all"
              style={{ width: stats.total ? `${(stats.open / stats.total) * 100}%` : "0%" }}></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">In Progress</span>
            <span className="text-gray-500">{stats.total ? Math.round((stats.inProgress / stats.total) * 100) : 0}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3">
            <div className="bg-yellow-400 h-3 rounded-full transition-all"
              style={{ width: stats.total ? `${(stats.inProgress / stats.total) * 100}%` : "0%" }}></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Closed</span>
            <span className="text-gray-500">{stats.total ? Math.round((stats.closed / stats.total) * 100) : 0}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3">
            <div className="bg-gray-400 h-3 rounded-full transition-all"
              style={{ width: stats.total ? `${(stats.closed / stats.total) * 100}%` : "0%" }}></div>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">High Priority</span>
            <span className="text-gray-500">{stats.total ? Math.round((stats.highPriority / stats.total) * 100) : 0}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3">
            <div className="bg-red-500 h-3 rounded-full transition-all"
              style={{ width: stats.total ? `${(stats.highPriority / stats.total) * 100}%` : "0%" }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}