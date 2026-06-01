import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav className="bg-purple-700 text-white px-6 py-4 shadow">
      <div className="max-w-5xl mx-auto flex justify-between items-center">
        <Link to="/dashboard" className="text-white text-sm hover:text-purple-200 transition">
          Dashboard
        </Link>
        <Link to="/" className="text-xl font-bold tracking-wide">🎫 Support CRM</Link>
        <Link
          to="/create"
          className="bg-white text-purple-700 font-semibold px-4 py-2 rounded hover:bg-purple-50 transition"
        >
          + New Ticket
        </Link>
      </div>
    </nav>
  );
}