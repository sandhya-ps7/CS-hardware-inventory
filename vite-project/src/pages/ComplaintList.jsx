import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const badge = {
  Open: "bg-red-100 text-red-700",
  "In Progress": "bg-yellow-100 text-yellow-700",
  Resolved: "bg-green-100 text-green-700",
};

export default function ComplaintList() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("");
  const canEdit = user?.role === "admin" || user?.role === "technician";

  const load = () =>
    api.get("/complaints", { params: { status } }).then((r) => setItems(r.data)).catch(() => {});
  useEffect(() => { load(); }, [status]);

  const update = async (id, body) => {
    try {
      await api.patch(`/complaints/${id}`, body);
      toast.success("Updated");
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed");
    }
  };

  const resolve = (id) => {
    const note = window.prompt("Resolution note (kya kiya?):");
    if (note === null) return;
    update(id, { status: "Resolved", resolutionNote: note });
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Complaints</h1>
        <Link to="/assets" className="text-blue-600">Back</Link>
      </div>

      <select className="border rounded p-2 mb-4" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All</option><option>Open</option><option>In Progress</option><option>Resolved</option>
      </select>

      <div className="overflow-x-auto bg-white rounded-xl shadow">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-3">Asset</th><th>By</th><th>Problem</th><th>Priority</th><th>Status</th>{canEdit && <th>Action</th>}</tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c._id} className="border-t align-top">
                <td className="p-3 font-medium">{c.asset?.assetTag}<div className="text-xs text-slate-500">{c.asset?.type}</div></td>
                <td>{c.submittedBy?.name}<div className="text-xs text-slate-500">{c.submittedBy?.contact}</div></td>
                <td className="max-w-xs">{c.description}{c.resolutionNote && <div className="text-xs text-green-700">Fix: {c.resolutionNote}</div>}</td>
                <td>{c.priority}</td>
                <td><span className={`px-2 py-1 rounded text-xs ${badge[c.status]}`}>{c.status}</span></td>
                {canEdit && (
                  <td>
                    {c.status === "Open" && <button onClick={() => update(c._id, { status: "In Progress" })} className="text-blue-600 mr-2">Start</button>}
                    {c.status !== "Resolved" && <button onClick={() => resolve(c._id)} className="text-green-700">Resolve</button>}
                  </td>
                )}
              </tr>
            ))}
            {!items.length && <tr><td colSpan="6" className="p-6 text-center text-slate-400">No complaints</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}