import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const canEdit = user?.role === "admin" || user?.role === "technician";

  const link = (to, text) => (
    <Link
      to={to}
      className={`px-3 py-1 rounded border border-white/60 ${pathname === to ? "bg-white text-blue-700" : "text-white"}`}
    >
      {text}
    </Link>
  );

  return (
    <div className="flex flex-wrap justify-between items-center gap-3 mb-4 bg-blue-700 px-4 py-3 rounded-xl shadow">
      <div>
        <h1 className="text-xl font-bold text-white">CS Dept Hardware Inventory</h1>
        <p className="text-xs text-white/80">Government Engineering College, Rewa</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-white">
        {link("/dashboard", "Dashboard")}
        {link("/assets", "Assets")}
        {canEdit && link("/assets/new", "+ Add Asset")}
        {link("/complaints", "Complaints")}
        {link("/complaint", "Raise Complaint")}
        {user?.role === "admin" && link("/users", "Users")}
        <span className="ml-2">{user?.name} ({user?.role})</span>
        <button onClick={logout} className="bg-white/20 px-3 py-1 rounded">Logout</button>
      </div>
    </div>
  );
}