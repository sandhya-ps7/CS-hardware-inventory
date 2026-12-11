
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const TYPES = ["PC", "Monitor", "Keyboard", "Mouse", "RAM", "HDD", "SSD", "Projector", "Switch", "Router", "Printer", "UPS", "Other"];
const STATUSES = ["Working", "Faulty", "Under Repair", "Retired"];
const badge = {
  Working: "bg-green-100 text-green-700",
  Faulty: "bg-red-100 text-red-700",
  "Under Repair": "bg-yellow-100 text-yellow-700",
  Retired: "bg-gray-200 text-gray-600",
};

export default function Assets() {
  const { user, logout } = useAuth();
  const [assets, setAssets] = useState([]);
  const [labs, setLabs] = useState([]);
  const [filters, setFilters] = useState({ q: "", type: "", status: "", lab: "" });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  useEffect(() => {
    api.get("/labs").then((r) => setLabs(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      api.get("/assets", { params: { ...filters, page } })
        .then((r) => {
          setAssets(r.data.data);
          setPages(r.data.pages || 1);
        })
        .catch(() => {});
    }, 300);
    return () => clearTimeout(t);
  }, [filters, page]);

  const set = (k) => (e) => { setPage(1); setFilters({ ...filters, [k]: e.target.value }); };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-4 ">
        <h1 className="text-2xl font-bold">Hardware Inventory</h1>
        <div className="text-sm flex items-center">
          {user?.role !== "faculty" && (
            <Link to="/assets/new" className="bg-blue-600 text-white px-3 py-1 rounded mr-3">+ Add Asset</Link>
          )}
          {user?.role === "admin" && (
            <Link to="/users" className="border px-3 py-1 rounded mr-3">Users</Link>
            
          )}
          <Link to="/complaints" className="border px-3 py-1 rounded mr-3">Complaints</Link>
          <Link to="/complaint" className="border px-3 py-1 rounded mr-3">Raise Complaint</Link>
          {user?.name} ({user?.role})
          <button onClick={logout} className="ml-3 text-red-600">Logout</button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <input className="border rounded p-2" placeholder="Search tag, brand, serial..." value={filters.q} onChange={set("q")} />
        <select className="border rounded p-2" value={filters.type} onChange={set("type")}>
          <option value="">All types</option>{TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select className="border rounded p-2" value={filters.status} onChange={set("status")}>
          <option value="">All status</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="border rounded p-2" value={filters.lab} onChange={set("lab")}>
          <option value="">All labs</option>{labs.map((l) => <option key={l._id} value={l._id}>{l.name}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-3">Tag</th><th>Type</th><th>Brand / Model</th><th>Lab</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {assets.map((a) => (
              <tr key={a._id} className="border-t">
                <td className="p-3 font-medium">{a.assetTag}</td>
                <td>{a.type}</td>
                <td>{a.brand} {a.model}</td>
                <td>{a.lab?.name || "-"}</td>
                <td><span className={`px-2 py-1 rounded text-xs ${badge[a.status]}`}>{a.status}</span></td>
                <td>
                  {user?.role !== "faculty" && (
                    <Link to={`/assets/${a._id}/edit`} className="text-blue-600">Edit</Link>
                  )}
                </td>
              </tr>
            ))}
            {!assets.length && <tr><td colSpan="6" className="p-6 text-center text-slate-400">No assets found</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center gap-3 mt-4">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="px-3 py-1 border rounded disabled:opacity-40">Prev</button>
        <span>Page {page} / {pages}</span>
        <button disabled={page >= pages} onClick={() => setPage(page + 1)} className="px-3 py-1 border rounded disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}